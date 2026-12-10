import { describe, expect, it } from "vitest";

import {
    CENTER_RADIUS,
    LOOP_AMPLITUDE,
    MAX_CENTER_SHARE,
    createLoopMotion,
} from "./loopMotion";

const FRAMES = 240;

// Deterministic stand-in for Math.random
const createRandom = (seed: number) => {
    let state = seed;

    return () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
    };
};

const getPath = (seed: number) => {
    const motion = createLoopMotion(createRandom(seed));

    return Array.from({ length: FRAMES + 1 }, (_, frame) =>
        motion(frame, FRAMES),
    );
};

describe("createLoopMotion", () => {
    it("reaches the full amplitude on both axes without exceeding it", () => {
        const path = getPath(1);
        const peakX = Math.max(...path.map(({ x }) => Math.abs(x)));
        const peakY = Math.max(...path.map(({ y }) => Math.abs(y)));

        expect(peakX).toBeLessThanOrEqual(LOOP_AMPLITUDE.x + 1e-9);
        expect(peakY).toBeLessThanOrEqual(LOOP_AMPLITUDE.y + 1e-9);
        expect(peakX).toBeGreaterThan(LOOP_AMPLITUDE.x * 0.95);
        expect(peakY).toBeGreaterThan(LOOP_AMPLITUDE.y * 0.95);
    });

    it("returns to the start after the loop", () => {
        const path = getPath(2);

        expect(path[FRAMES].x).toBeCloseTo(path[0].x);
        expect(path[FRAMES].y).toBeCloseTo(path[0].y);
    });

    it("moves back and forth on each axis", () => {
        const path = getPath(3);

        (["x", "y"] as const).forEach((axis) => {
            let reversals = 0;
            for (let frame = 2; frame <= FRAMES; frame++) {
                const step = path[frame][axis] - path[frame - 1][axis];
                const previousStep =
                    path[frame - 1][axis] - path[frame - 2][axis];
                if (Math.sign(step) !== Math.sign(previousStep)) reversals++;
            }

            expect(reversals).toBeGreaterThanOrEqual(2);
        });
    });

    it("moves smoothly without jumps", () => {
        const path = getPath(4);

        for (let frame = 1; frame <= FRAMES; frame++) {
            const distance = Math.hypot(
                path[frame].x - path[frame - 1].x,
                path[frame].y - path[frame - 1].y,
            );

            // Less than a tenth of the full movement between two frames
            expect(distance).toBeLessThan(0.1);
        }
    });

    it("rarely passes close to the center", () => {
        [5, 6, 7, 8].forEach((seed) => {
            const path = getPath(seed).slice(0, FRAMES);
            const nearCenter = path.filter(
                ({ x, y }) =>
                    Math.hypot(x / LOOP_AMPLITUDE.x, y / LOOP_AMPLITUDE.y) <
                    CENTER_RADIUS,
            ).length;

            // Some leeway, since the movement is checked at other points than the frames
            expect(nearCenter / FRAMES).toBeLessThanOrEqual(
                MAX_CENTER_SHARE + 0.02,
            );
        });
    });

    it("creates a different movement each time", () => {
        const first = getPath(9)[60];
        const second = getPath(10)[60];

        expect(first.x).not.toBeCloseTo(second.x);
    });
});
