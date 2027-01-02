import type { ArtworkData } from "data/artworkData/artworkData";
import type { ArtworkMode } from "hooks/useStore";

// Depth needs parallax data and motion needs a video, still always works
export const isModeSupported = (artwork: ArtworkData, mode: ArtworkMode) =>
    (mode !== "depth" || !!artwork.parallax) &&
    (mode !== "motion" || !!artwork.video);

// Depth and motion stand in for each other before giving up on an effect.
// A selected still is never upgraded.
const modeCandidates: Record<ArtworkMode, ArtworkMode[]> = {
    still: ["still"],
    depth: ["depth", "motion", "still"],
    motion: ["motion", "depth", "still"],
};

/**
 * Returns the selected mode if the artwork supports it, otherwise its first supported fallback.
 * Depth is skipped as a fallback only while the tilt permission has not been requested yet
 * (iOS can only ask within a click). Once granted or denied, depth works as a fallback.
 * Still always works.
 */
export const getActiveMode = (
    artwork: ArtworkData,
    selectedMode: ArtworkMode,
    canAutoSelectDepth: boolean,
): ArtworkMode =>
    modeCandidates[selectedMode].find(
        (mode) =>
            isModeSupported(artwork, mode) &&
            (mode !== "depth" || mode === selectedMode || canAutoSelectDepth),
    ) ?? "still";
