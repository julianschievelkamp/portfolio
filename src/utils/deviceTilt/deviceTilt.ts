// Shared source for the device tilt (gyroscope). A single "deviceorientation" listener serves
// all subscribers and is only attached while someone is subscribed and permission is granted.

export type TiltPermission = "unsupported" | "required" | "granted" | "denied";

export interface Tilt {
    // Each between -1 and 1, relative to how the device is currently held
    x: number;
    y: number;
}

type TiltListener = (tilt: Tilt) => void;

type OrientationEventConstructor = typeof DeviceOrientationEvent & {
    // Only available in Safari on iOS, needs to be called from a user gesture
    requestPermission?: () => Promise<"granted" | "denied">;
};

// Tilt angle in degrees that corresponds to the full movement. Phones are tilted only
// slightly in practice, so a small angle already reaches the full movement.
const MAX_ANGLE = 4;
// Rotation in degrees beyond which the device counts as held differently (e.g. switched
// from lying flat to upright). The rest position then quickly catches up with it.
const RECENTER_ANGLE = 45;
// Catching up ends once the rest position is this close (in degrees)
const RECENTER_DONE_ANGLE = 0.1;
// Share of the remaining distance caught up per sensor event while catching up
const RECENTER_SPEED = 0.12;
// Time in ms after which a held tilt has returned halfway to the center. Like the native
// effect, the image reacts to movement and then glides back, so the artwork rests centered.
export const RETURN_HALF_LIFE = 1000;
// Longest gap between two sensor events that still counts, so a pause causes no jump
export const MAX_EVENT_GAP = 100;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

// Device orientation as a unit quaternion. Unlike the reported Euler angles it has no
// gimbal lock, which makes the tilt jump and jitter when the device is held upright.
interface Quaternion {
    w: number;
    x: number;
    y: number;
    z: number;
}

let permission: TiltPermission | null = null;
let baseline: Quaternion | null = null;
let isRecentering = false;
let lastEventTime: number | null = null;
let isListening = false;

const permissionListeners = new Set<() => void>();
const tiltListeners = new Set<TiltListener>();

const clamp = (value: number) => Math.min(Math.max(value, -1), 1);

const getOrientationEvent = () =>
    typeof window === "undefined"
        ? undefined
        : (window.DeviceOrientationEvent as
              OrientationEventConstructor | undefined);

// Only WebKit (every browser on iPhone and iPad) asks for permission to use the sensor
const isWebKitOnIOS = () =>
    typeof getOrientationEvent()?.requestPermission === "function";

// Screen rotation in degrees, counted from portrait like the sensor on iOS. The iPad counts
// screen.orientation.angle from landscape though, which would swap the axes in every position.
const getScreenAngle = () => {
    if (typeof window.orientation === "number") return window.orientation;

    const orientation = window.screen.orientation;
    if (!orientation) return 0;

    const isPortrait = orientation.type.startsWith("portrait");
    const isCountedFromLandscape =
        isWebKitOnIOS() && (orientation.angle % 180 === 0) !== isPortrait;

    return isCountedFromLandscape
        ? (orientation.angle + 270) % 360
        : orientation.angle;
};

const multiply = (a: Quaternion, b: Quaternion): Quaternion => ({
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
});

const conjugate = ({ w, x, y, z }: Quaternion): Quaternion => ({
    w,
    x: -x,
    y: -y,
    z: -z,
});

const dot = (a: Quaternion, b: Quaternion) =>
    a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z;

const normalize = (q: Quaternion): Quaternion => {
    const length = Math.sqrt(dot(q, q)) || 1;

    return {
        w: q.w / length,
        x: q.x / length,
        y: q.y / length,
        z: q.z / length,
    };
};

const axisRotation = (axis: "x" | "y" | "z", degrees: number): Quaternion => {
    const half = (degrees * DEG_TO_RAD) / 2;

    return { w: Math.cos(half), x: 0, y: 0, z: 0, [axis]: Math.sin(half) };
};

// The sensor reports intrinsic rotations around z (alpha), x (beta) and y (gamma)
const fromEulerAngles = (
    alpha: number,
    beta: number,
    gamma: number,
): Quaternion =>
    multiply(
        multiply(axisRotation("z", alpha), axisRotation("x", beta)),
        axisRotation("y", gamma),
    );

// Moves the rest position a little towards the current orientation (along the shorter way)
const approach = (from: Quaternion, to: Quaternion, amount: number) => {
    const sign = dot(from, to) < 0 ? -1 : 1;

    return normalize({
        w: from.w + (sign * to.w - from.w) * amount,
        x: from.x + (sign * to.x - from.x) * amount,
        y: from.y + (sign * to.y - from.y) * amount,
        z: from.z + (sign * to.z - from.z) * amount,
    });
};

// Rotation from the rest position to the current orientation, in degrees around the
// device's own x axis (top edge towards or away) and y axis (side edges up or down),
// plus the total rotation in any direction
const getRelativeAngles = (from: Quaternion, to: Quaternion) => {
    let relative = multiply(conjugate(from), to);
    if (relative.w < 0) relative = { ...conjugate(relative), w: -relative.w };

    const sine = Math.hypot(relative.x, relative.y, relative.z);
    const total = 2 * Math.atan2(sine, relative.w);
    const scale = sine < 1e-9 ? 2 : total / sine;

    return {
        beta: relative.x * scale * RAD_TO_DEG,
        gamma: relative.y * scale * RAD_TO_DEG,
        total: total * RAD_TO_DEG,
    };
};

// Share of the rest position's distance to the current orientation it covers per sensor event.
// It always follows slowly, so a held tilt glides back to the center over time. Tilted beyond
// the range, it is pulled along at least enough that the image stays at the edge and reacts
// right away when tilted back. A clearly different way of holding the device is caught up
// until the image is centered again, so tilting works from the new position right away.
const getBaselineDrift = (angle: number, elapsed: number) => {
    if (angle > RECENTER_ANGLE) isRecentering = true;
    if (angle < RECENTER_DONE_ANGLE) isRecentering = false;

    if (isRecentering) return RECENTER_SPEED;

    const returnDrift = 1 - 0.5 ** (elapsed / RETURN_HALF_LIFE);
    const edgeDrift =
        angle > MAX_ANGLE ? (1 - MAX_ANGLE / angle) * RECENTER_SPEED : 0;

    return Math.max(returnDrift, edgeDrift);
};

// Swaps the axes so "left" and "up" stay the same in landscape and upside down
const toScreenAxes = (beta: number, gamma: number, angle: number): Tilt => {
    if (angle === 90) return { x: beta, y: -gamma };
    if (angle === 270 || angle === -90) return { x: -beta, y: gamma };
    if (angle === 180) return { x: -gamma, y: -beta };

    return { x: gamma, y: beta };
};

const handleOrientation = (event: DeviceOrientationEvent) => {
    if (event.beta === null || event.gamma === null) return;

    // Safari on iOS reports alpha relative to an arbitrary start, which is fine here
    const orientation = fromEulerAngles(
        event.alpha ?? 0,
        event.beta,
        event.gamma,
    );

    const now = performance.now();
    const elapsed = Math.min(now - (lastEventTime ?? now), MAX_EVENT_GAP);
    lastEventTime = now;

    baseline ??= orientation;
    baseline = approach(
        baseline,
        orientation,
        getBaselineDrift(
            getRelativeAngles(baseline, orientation).total,
            elapsed,
        ),
    );

    const { beta, gamma } = getRelativeAngles(baseline, orientation);
    const angles = toScreenAxes(beta, gamma, getScreenAngle());

    const tilt = {
        x: clamp(angles.x / MAX_ANGLE),
        y: clamp(angles.y / MAX_ANGLE),
    };

    tiltListeners.forEach((listener) => listener(tilt));
};

const updateListening = () => {
    const shouldListen = permission === "granted" && tiltListeners.size > 0;
    if (shouldListen === isListening) return;

    isListening = shouldListen;
    baseline = null;
    isRecentering = false;
    lastEventTime = null;

    if (shouldListen) {
        window.addEventListener("deviceorientation", handleOrientation);
    } else {
        window.removeEventListener("deviceorientation", handleOrientation);
    }
};

const setPermission = (next: TiltPermission) => {
    permission = next;
    permissionListeners.forEach((listener) => listener());
    updateListening();
};

// iOS remembers the decision for the site and then answers right away without a click.
// An undecided request fails without a click, so it stays required and no dialog is shown.
const restorePermission = async (
    requestPermission: () => Promise<"granted" | "denied">,
) => {
    try {
        const result = await requestPermission();
        if (permission === "required") setPermission(result);
    } catch {
        // Not decided yet, a click has to ask
    }
};

// Only touch devices are considered, desktop browsers partly report a sensor without having one
export const getTiltPermission = (): TiltPermission => {
    if (permission) return permission;

    const OrientationEvent = getOrientationEvent();

    if (
        !OrientationEvent ||
        !window.matchMedia?.("(pointer: coarse)").matches
    ) {
        permission = "unsupported";
    } else if (typeof OrientationEvent.requestPermission === "function") {
        permission = "required";
        void restorePermission(OrientationEvent.requestPermission);
    } else {
        permission = "granted";
    }

    return permission;
};

export const requestTiltPermission = async () => {
    const requestPermission = getOrientationEvent()?.requestPermission;
    if (!requestPermission) return;

    try {
        setPermission(
            (await requestPermission()) === "granted" ? "granted" : "denied",
        );
    } catch {
        // Fails outside of a user gesture or without https
        setPermission("denied");
    }
};

export const subscribeToTiltPermission = (listener: () => void) => {
    permissionListeners.add(listener);

    return () => {
        permissionListeners.delete(listener);
    };
};

export const subscribeToTilt = (listener: TiltListener) => {
    getTiltPermission();
    tiltListeners.add(listener);
    updateListening();

    return () => {
        tiltListeners.delete(listener);
        updateListening();
    };
};

// Only for tests: forgets the detected permission and all subscribers
export const resetDeviceTilt = () => {
    tiltListeners.clear();
    permissionListeners.clear();
    updateListening();
    permission = null;
};
