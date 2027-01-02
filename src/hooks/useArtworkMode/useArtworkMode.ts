import type { ArtworkData } from "data/artworkData/artworkData";
import { useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import { getActiveMode } from "utils/artworkMode/artworkMode";

// The mode that is actually shown for the artwork. The selected mode is kept in the store,
// so it comes back as soon as an artwork supports it again.
export const useArtworkMode = (artwork: ArtworkData | undefined) => {
    const selectedMode = useStore((state) => state.selectedMode);
    const { permission } = useTiltPermission();

    if (!artwork) return "still";

    // Depth works without a click unless the tilt permission still has to be asked for (iOS)
    const canAutoSelectDepth = permission !== "required";
    // Without a choice yet, depth is the default where it works without a click
    const preferredMode =
        selectedMode ?? (canAutoSelectDepth ? "depth" : "still");

    return getActiveMode(artwork, preferredMode, canAutoSelectDepth);
};
