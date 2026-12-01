import type { PortfolioItem } from "data/portfolioData";
import { useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import { getActiveMode } from "utils/artworkMode/artworkMode";

// The mode that is actually shown for the item. The selected mode is kept in the store,
// so it comes back as soon as an item supports it again.
export const useActiveMode = (item: PortfolioItem | undefined) => {
    const selectedMode = useStore((state) => state.selectedMode);
    const { permission } = useTiltPermission();

    if (!item) return "still";

    // Depth works without a click unless the tilt permission still has to be asked for (iOS)
    const canAutoSelectDepth = permission !== "required";
    // Without a choice yet, depth is the default where it works without a click
    const preferredMode =
        selectedMode ?? (canAutoSelectDepth ? "depth" : "still");

    return getActiveMode(item, preferredMode, canAutoSelectDepth);
};
