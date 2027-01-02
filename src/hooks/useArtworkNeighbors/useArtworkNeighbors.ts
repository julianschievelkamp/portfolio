import { useEffect } from "react";

import { artworkData } from "data/artworkData/artworkData";

// Preloads the images of the previous and next artwork so switching reacts instantly.
// Only starts once the current artwork is done, so its loading is not slowed down.
export const useArtworkNeighbors = (activeIndex: number, enabled: boolean) => {
    useEffect(() => {
        if (!enabled || activeIndex < 0) return;

        const count = artworkData.length;
        const neighbors = [
            artworkData[(activeIndex - 1 + count) % count],
            artworkData[(activeIndex + 1) % count],
        ];

        neighbors.forEach((artwork) => {
            if (!artwork) return;

            const preloader = new window.Image();
            preloader.src = artwork.image.src;
        });
    }, [activeIndex, enabled]);
};
