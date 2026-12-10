import type { Tilt } from "utils/deviceTilt/deviceTilt";

// Largest viewing direction of the slow drift without mouse or tilt input, per axis
export const DRIFT_AMPLITUDE: Tilt = { x: 0.75, y: 0.5 };
// Largest viewing direction of the exported loop, per axis. Close to the full movement
// that tilting reaches, but short of it, since nobody holds the phone at its limit.
export const LOOP_AMPLITUDE: Tilt = { x: 0.9, y: 0.9 };

// Swings per loop of the overlaid back and forth movements on each axis. Whole numbers
// only, so every swing ends where it started and the video loops without a seam.
const HARMONICS = [1, 2, 3, 4];
// Near the center the effect is barely visible. Within this share of the amplitude...
export const CENTER_RADIUS = 0.35;
// ...the movement may spend at most this share of the loop
export const MAX_CENTER_SHARE = 0.05;
// Random movements tried until one avoids the center, the best one is used otherwise
const MAX_ATTEMPTS = 50;
// Points per loop at which a movement is checked
const SAMPLES = 512;

export type LoopMotion = (frame: number, frameCount: number) => Tilt;

// Position on one axis between -1 and 1 for a progress through the loop between 0 and 1
type AxisMotion = (progress: number) => number;

// Slow, wide swings dominate and faster, smaller ones add life to it
const createAxisMotion = (random: () => number): AxisMotion => {
    const swings = HARMONICS.map((harmonic) => ({
        harmonic,
        amplitude: (0.5 + 0.5 * random()) / harmonic,
        phase: random() * 2 * Math.PI,
    }));
    const getPosition = (progress: number) =>
        swings.reduce(
            (sum, { harmonic, amplitude, phase }) =>
                sum +
                amplitude * Math.sin(2 * Math.PI * harmonic * progress + phase),
            0,
        );

    // Scaled so the widest swing reaches the full amplitude
    let peak = 0;
    for (let sample = 0; sample < SAMPLES; sample++) {
        peak = Math.max(peak, Math.abs(getPosition(sample / SAMPLES)));
    }

    return (progress) => getPosition(progress) / peak;
};

// Share of the loop that a movement spends near the center
const getCenterShare = (x: AxisMotion, y: AxisMotion) => {
    let nearCenter = 0;
    for (let sample = 0; sample < SAMPLES; sample++) {
        const progress = sample / SAMPLES;
        if (Math.hypot(x(progress), y(progress)) < CENTER_RADIUS) nearCenter++;
    }

    return nearCenter / SAMPLES;
};

// Random free movement, like someone tilting the phone to try the effect: both axes swing
// back and forth on their own, so it wanders in curves and diagonals instead of following
// a fixed path. Calm, but not mechanical. Each call creates a different movement.
export const createLoopMotion = (
    random: () => number = Math.random,
): LoopMotion => {
    let best = { x: createAxisMotion(random), y: createAxisMotion(random) };
    let bestShare = getCenterShare(best.x, best.y);

    for (
        let attempt = 1;
        attempt < MAX_ATTEMPTS && bestShare > MAX_CENTER_SHARE;
        attempt++
    ) {
        const candidate = {
            x: createAxisMotion(random),
            y: createAxisMotion(random),
        };
        const share = getCenterShare(candidate.x, candidate.y);

        if (share < bestShare) {
            best = candidate;
            bestShare = share;
        }
    }

    return (frame, frameCount) => {
        const progress = (frame % frameCount) / frameCount;

        return {
            x: best.x(progress) * LOOP_AMPLITUDE.x,
            y: best.y(progress) * LOOP_AMPLITUDE.y,
        };
    };
};
