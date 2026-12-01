import type { PortfolioItem } from "data/portfolioData";
import { type ArtworkMode, artworkModes } from "hooks/useStore";

// Depth needs parallax data and motion needs a video, still always works
export const isModeSupported = (item: PortfolioItem, mode: ArtworkMode) =>
    (mode !== "depth" || !!item.parallax) &&
    (mode !== "motion" || !!item.video);

/**
 * Returns the selected mode if the item supports it, otherwise the next lower supported mode.
 * Depth is skipped as a fallback only while the tilt permission has not been requested yet
 * (iOS can only ask within a click). Once granted or denied, depth works as a fallback.
 * Still always works.
 */
export const getActiveMode = (
    item: PortfolioItem,
    selectedMode: ArtworkMode,
    canAutoSelectDepth: boolean,
): ArtworkMode => {
    const candidates = artworkModes
        .slice(0, artworkModes.indexOf(selectedMode) + 1)
        .reverse();

    return (
        candidates.find(
            (mode) =>
                isModeSupported(item, mode) &&
                (mode !== "depth" ||
                    mode === selectedMode ||
                    canAutoSelectDepth),
        ) ?? "still"
    );
};
