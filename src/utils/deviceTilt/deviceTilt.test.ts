import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    MAX_EVENT_GAP,
    RETURN_HALF_LIFE,
    getTiltPermission,
    requestTiltPermission,
    resetDeviceTilt,
    subscribeToTilt,
    subscribeToTiltPermission,
} from "./deviceTilt";

class FakeOrientationEvent extends Event {}

const mockTouchDevice = (isTouch: boolean) => {
    vi.stubGlobal(
        "matchMedia",
        (query: string) =>
            ({ matches: isTouch, media: query }) as MediaQueryList,
    );
};

const tiltDevice = (beta: number, gamma: number, alpha = 0) => {
    const event = new Event("deviceorientation") as Event & {
        alpha: number;
        beta: number;
        gamma: number;
    };
    event.alpha = alpha;
    event.beta = beta;
    event.gamma = gamma;
    window.dispatchEvent(event);
};

describe("deviceTilt", () => {
    // Sensor events arrive at this time, so a test controls how much time passes
    let now = 0;

    beforeEach(() => {
        resetDeviceTilt();
        mockTouchDevice(true);
        now = 0;
        vi.spyOn(performance, "now").mockImplementation(() => now);
    });

    afterEach(() => {
        vi.restoreAllMocks();
        resetDeviceTilt();
        vi.unstubAllGlobals();
    });

    it("is unsupported without the orientation API", () => {
        vi.stubGlobal("DeviceOrientationEvent", undefined);

        expect(getTiltPermission()).toBe("unsupported");
    });

    it("is unsupported on devices without touch input", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        mockTouchDevice(false);

        expect(getTiltPermission()).toBe("unsupported");
    });

    it("is granted right away where no permission is needed (Android)", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);

        expect(getTiltPermission()).toBe("granted");
    });

    it("requires a permission request on iOS and notifies after granting", async () => {
        const requestPermission = vi.fn().mockResolvedValue("granted");
        vi.stubGlobal(
            "DeviceOrientationEvent",
            Object.assign(class extends FakeOrientationEvent {}, {
                requestPermission,
            }),
        );
        const onChange = vi.fn();
        subscribeToTiltPermission(onChange);

        expect(getTiltPermission()).toBe("required");

        await requestTiltPermission();

        expect(requestPermission).toHaveBeenCalled();
        expect(getTiltPermission()).toBe("granted");
        expect(onChange).toHaveBeenCalled();
    });

    it("restores a permission granted on an earlier visit without a click", async () => {
        vi.stubGlobal(
            "DeviceOrientationEvent",
            Object.assign(class extends FakeOrientationEvent {}, {
                requestPermission: vi.fn().mockResolvedValue("granted"),
            }),
        );
        const onChange = vi.fn();
        subscribeToTiltPermission(onChange);

        expect(getTiltPermission()).toBe("required");

        await vi.waitFor(() => expect(getTiltPermission()).toBe("granted"));
        expect(onChange).toHaveBeenCalled();
    });

    it("stays required while the permission has not been decided yet", async () => {
        const requestPermission = vi
            .fn()
            .mockRejectedValue(new Error("NotAllowedError"));
        vi.stubGlobal(
            "DeviceOrientationEvent",
            Object.assign(class extends FakeOrientationEvent {}, {
                requestPermission,
            }),
        );

        expect(getTiltPermission()).toBe("required");

        await vi.waitFor(() => expect(requestPermission).toHaveBeenCalled());
        await Promise.resolve();
        expect(getTiltPermission()).toBe("required");
    });

    it("is denied when the permission request fails", async () => {
        vi.stubGlobal(
            "DeviceOrientationEvent",
            Object.assign(class extends FakeOrientationEvent {}, {
                requestPermission: vi.fn().mockRejectedValue(new Error()),
            }),
        );
        getTiltPermission();

        await requestTiltPermission();

        expect(getTiltPermission()).toBe("denied");
    });

    it("reports the tilt relative to the rest position, limited to -1 to 1", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        // The first event sets the rest position
        tiltDevice(40, 0);
        expect(listener).toHaveBeenLastCalledWith({ x: 0, y: 0 });

        tiltDevice(40, 60);
        expect(listener.mock.lastCall?.[0]).toMatchObject({ x: 1 });
    });

    it("stays steady when the device is held upright", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        tiltDevice(90, 0, 0);
        // Upright, alpha and gamma can jump in opposite directions for the same orientation
        tiltDevice(90, -20, 20);

        const tilt = listener.mock.lastCall?.[0];
        expect(tilt.x).toBeCloseTo(0);
        expect(tilt.y).toBeCloseTo(0);
    });

    it("follows a small tilt while the device is held upright", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        tiltDevice(90, 0, 0);
        tiltDevice(88, 0, 0);

        expect(listener.mock.lastCall?.[0].y).toBeCloseTo(-0.5, 1);
    });

    it("recenters quickly when the device is held in a new position", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        // Starts lying flat, then is held upright for about a second
        tiltDevice(0, 0);
        for (let event = 0; event < 60; event += 1) tiltDevice(90, 0);

        expect(listener.mock.lastCall?.[0].y).toBeCloseTo(0, 1);

        // Tilting now works relative to the upright position
        tiltDevice(88, 0);
        expect(listener.mock.lastCall?.[0].y).toBeLessThan(-0.4);
    });

    it("glides back to the center while a tilt is held", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        tiltDevice(40, 0);
        tiltDevice(40, 3.2);
        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(0.8);

        // Held for one half-life at 60 events per second: halfway back to the center
        for (
            let event = 0;
            event < (RETURN_HALF_LIFE / 1000) * 60;
            event += 1
        ) {
            now += 1000 / 60;
            tiltDevice(40, 3.2);
        }
        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(0.4, 1);

        // Held much longer: centered
        for (let event = 0; event < 1200; event += 1) {
            now += 1000 / 60;
            tiltDevice(40, 3.2);
        }
        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(0, 1);
    });

    it("does not jump to the center after a pause between sensor events", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        tiltDevice(40, 0);
        now += 10_000;
        tiltDevice(40, 3.2);

        // Only the longest counted gap passes, not the whole pause
        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(
            0.8 * 0.5 ** (MAX_EVENT_GAP / RETURN_HALF_LIFE),
        );
    });

    it("stays at the edge when tilted beyond the range and reacts when tilted back", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        subscribeToTilt(listener);

        tiltDevice(40, 0);
        for (let event = 0; event < 600; event += 1) tiltDevice(40, 10);

        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(1);

        tiltDevice(40, 8);
        expect(listener.mock.lastCall?.[0].x).toBeLessThan(0.7);
    });

    it("swaps the axes in landscape, also with only the legacy orientation API", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        vi.stubGlobal("orientation", 90);
        const listener = vi.fn();
        subscribeToTilt(listener);

        // Tilting the top edge (beta) moves the image sideways in landscape
        tiltDevice(40, 0);
        tiltDevice(42, 0);

        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(0.5, 1);
        expect(listener.mock.lastCall?.[0].y).toBeCloseTo(0);
    });

    it("keeps the axes on the iPad, which counts the screen angle from landscape", async () => {
        vi.stubGlobal(
            "DeviceOrientationEvent",
            Object.assign(class extends FakeOrientationEvent {}, {
                requestPermission: vi.fn().mockResolvedValue("granted"),
            }),
        );
        vi.stubGlobal("screen", {
            orientation: { angle: 90, type: "portrait-primary" },
        });
        getTiltPermission();
        await requestTiltPermission();
        const listener = vi.fn();
        subscribeToTilt(listener);

        // Held in portrait: tilting the side edges (gamma) moves the image sideways
        tiltDevice(40, 0);
        tiltDevice(40, 2);

        expect(listener.mock.lastCall?.[0].x).toBeCloseTo(0.5, 1);
        expect(listener.mock.lastCall?.[0].y).toBeCloseTo(0);
    });

    it("stops listening once all subscribers are gone", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        const unsubscribe = subscribeToTilt(listener);

        unsubscribe();
        tiltDevice(40, 10);

        expect(listener).not.toHaveBeenCalled();
    });
});
