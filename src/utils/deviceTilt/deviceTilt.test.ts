import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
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

const tiltDevice = (beta: number, gamma: number) => {
    const event = new Event("deviceorientation") as Event & {
        beta: number;
        gamma: number;
    };
    event.beta = beta;
    event.gamma = gamma;
    window.dispatchEvent(event);
};

describe("deviceTilt", () => {
    beforeEach(() => {
        resetDeviceTilt();
        mockTouchDevice(true);
    });

    afterEach(() => {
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

    it("stops listening once all subscribers are gone", () => {
        vi.stubGlobal("DeviceOrientationEvent", FakeOrientationEvent);
        const listener = vi.fn();
        const unsubscribe = subscribeToTilt(listener);

        unsubscribe();
        tiltDevice(40, 10);

        expect(listener).not.toHaveBeenCalled();
    });
});
