import { describe, expect, it } from "vitest";

import { DRIFT_AMPLITUDE, getLoopTilt } from "./loopMotion";

const FRAMES = 240;

describe("getLoopTilt", () => {
    it("starts at the top of the ellipse", () => {
        const tilt = getLoopTilt(0, FRAMES);

        expect(tilt.x).toBeCloseTo(0);
        expect(tilt.y).toBeCloseTo(DRIFT_AMPLITUDE.y);
    });

    it("goes around the ellipse twice per loop", () => {
        expect(getLoopTilt(30, FRAMES).x).toBeCloseTo(DRIFT_AMPLITUDE.x);
        expect(getLoopTilt(60, FRAMES).y).toBeCloseTo(-DRIFT_AMPLITUDE.y);
        expect(getLoopTilt(120, FRAMES).y).toBeCloseTo(DRIFT_AMPLITUDE.y);
    });

    it("returns to the start after the loop", () => {
        const start = getLoopTilt(0, FRAMES);
        const end = getLoopTilt(FRAMES, FRAMES);

        expect(end.x).toBeCloseTo(start.x);
        expect(end.y).toBeCloseTo(start.y);
    });
});
