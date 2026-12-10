import type { Tilt } from "utils/deviceTilt/deviceTilt";

// Largest viewing direction of the slow drift without mouse or tilt input, per axis
export const DRIFT_AMPLITUDE: Tilt = { x: 0.6, y: 0.35 };

// Viewing direction on an ellipse that is passed exactly once over all frames. The frame
// after the last one would be the first again, so the video loops without a visible seam.
export const getLoopTilt = (frame: number, frameCount: number): Tilt => {
    const angle = (2 * Math.PI * frame) / frameCount;

    return {
        x: Math.sin(angle) * DRIFT_AMPLITUDE.x,
        y: Math.cos(angle) * DRIFT_AMPLITUDE.y,
    };
};
