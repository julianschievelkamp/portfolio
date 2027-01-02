import { useEffect, useState } from "react";
import { usePageContext } from "vike-react/usePageContext";

import { artworkData } from "data/artworkData/artworkData";
import { useArtworkNeighbors } from "hooks/useArtworkNeighbors/useArtworkNeighbors";
import { useArtworkPreload } from "hooks/useArtworkPreload/useArtworkPreload";
import { useStore } from "hooks/useStore";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

export const useArtworkLoad = () => {
    const lightboxOpen = useStore((state) => state.lightboxOpen);
    const activeIndex = useStore((state) => state.activeIndex);

    const activeArtwork = artworkData[activeIndex];
    // Nothing is active during pre-rendering, so the URL brings the artwork into the static HTML
    const { urlPathname } = usePageContext();
    const loadedArtwork = useArtworkPreload(
        activeArtwork ?? getRouteArtwork(urlPathname),
    );

    const [loadedImage, setLoadedImage] = useState<string | null>(null);
    const [isArtworkRevealed, setIsArtworkRevealed] = useState(false);

    // The image of the displayed artwork is fully loaded
    const isImageLoaded =
        !!loadedArtwork && loadedImage === loadedArtwork.image.src;
    // The selected artwork is displayed and its image is fully loaded
    const isArtworkReady =
        lightboxOpen && isImageLoaded && loadedArtwork === activeArtwork;

    // After reopening with another artwork, the previous one stays mounted but hidden until
    // the new one is preloaded. While navigating it stays revealed and thus keeps playing.
    const isArtworkShown =
        lightboxOpen && (loadedArtwork === activeArtwork || isArtworkRevealed);

    useArtworkNeighbors(activeIndex, isArtworkReady);

    // Reset on closing so the Artwork fades in again the next time it opens
    if (!lightboxOpen && isArtworkRevealed) {
        setIsArtworkRevealed(false);
    }

    useEffect(() => {
        if (!isArtworkReady) return;

        // A frame with opacity 0 must be rendered so the transition takes effect
        const frame = requestAnimationFrame(() => setIsArtworkRevealed(true));

        return () => cancelAnimationFrame(frame);
    }, [isArtworkReady]);

    return {
        loadedArtwork,
        isArtworkRevealed,
        isArtworkShown,
        setLoadedImage,
    };
};
