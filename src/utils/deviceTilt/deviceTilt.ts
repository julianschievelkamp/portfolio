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
const MAX_ANGLE = 10;
// How quickly the rest position follows the way the device is held (per sensor event).
// Slow enough that a held tilt keeps its effect for several seconds.
const BASELINE_DRIFT = 0.003;

let permission: TiltPermission | null = null;
let baseline: Tilt | null = null;
let isListening = false;

const permissionListeners = new Set<() => void>();
const tiltListeners = new Set<TiltListener>();

const clamp = (value: number) => Math.min(Math.max(value, -1), 1);

const getOrientationEvent = () =>
    typeof window === "undefined"
        ? undefined
        : (window.DeviceOrientationEvent as
              OrientationEventConstructor | undefined);

const getScreenAngle = () => window.screen.orientation?.angle ?? 0;

// Swaps the axes so "left" and "up" stay the same in landscape orientation
const toScreenAxes = (beta: number, gamma: number, angle: number): Tilt => {
    if (angle === 90) return { x: beta, y: -gamma };
    if (angle === 270 || angle === -90) return { x: -beta, y: gamma };

    return { x: gamma, y: beta };
};

const handleOrientation = (event: DeviceOrientationEvent) => {
    if (event.beta === null || event.gamma === null) return;

    const angles = toScreenAxes(event.beta, event.gamma, getScreenAngle());

    baseline ??= angles;
    baseline = {
        x: baseline.x + (angles.x - baseline.x) * BASELINE_DRIFT,
        y: baseline.y + (angles.y - baseline.y) * BASELINE_DRIFT,
    };

    const tilt = {
        x: clamp((angles.x - baseline.x) / MAX_ANGLE),
        y: clamp((angles.y - baseline.y) / MAX_ANGLE),
    };

    tiltListeners.forEach((listener) => listener(tilt));
};

const updateListening = () => {
    const shouldListen = permission === "granted" && tiltListeners.size > 0;
    if (shouldListen === isListening) return;

    isListening = shouldListen;
    baseline = null;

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
