import type { Tilt } from "utils/deviceTilt/deviceTilt";

// Largest viewing direction of the slow drift without mouse or tilt input, per axis
export const DRIFT_AMPLITUDE: Tilt = { x: 0.6, y: 0.35 };

// Rounds around the ellipse per loop
const ROUNDS = 1;

// Viewing direction for one frame of the loop, at constant speed around the ellipse. The
// frame after the last one would be the first again, so the video loops without a seam.
export const getLoopTilt = (frame: number, frameCount: number): Tilt => {
    const angle = (2 * Math.PI * ROUNDS * (frame % frameCount)) / frameCount;

    return {
        x: Math.sin(angle) * DRIFT_AMPLITUDE.x,
        y: Math.cos(angle) * DRIFT_AMPLITUDE.y,
    };
};
