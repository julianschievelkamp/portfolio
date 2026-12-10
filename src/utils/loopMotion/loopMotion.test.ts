import { describe, expect, it } from "vitest";

import { DRIFT_AMPLITUDE, getLoopTilt } from "./loopMotion";

describe("getLoopTilt", () => {
    it("starts at the top of the ellipse", () => {
        const tilt = getLoopTilt(0, 240);

        expect(tilt.x).toBeCloseTo(0);
        expect(tilt.y).toBeCloseTo(DRIFT_AMPLITUDE.y);
    });

    it("reaches the full amplitude on both axes", () => {
        expect(getLoopTilt(60, 240).x).toBeCloseTo(DRIFT_AMPLITUDE.x);
        expect(getLoopTilt(120, 240).y).toBeCloseTo(-DRIFT_AMPLITUDE.y);
    });

    it("returns to the start after one full loop", () => {
        const start = getLoopTilt(0, 240);
        const end = getLoopTilt(240, 240);

        expect(end.x).toBeCloseTo(start.x);
        expect(end.y).toBeCloseTo(start.y);
    });
});
