import { useEffect, useState } from "react";

import type { ArtworkData } from "data/artworkData/artworkData";

// Returns the most recently fully loaded artwork; new images are preloaded in advance.
export const useArtworkPreload = (activeArtwork?: ArtworkData) => {
    const [loadedArtwork, setLoadedArtwork] = useState(activeArtwork);

    useEffect(() => {
        if (!activeArtwork || activeArtwork === loadedArtwork) return;

        let cancelled = false;
        const preloader = new window.Image();
        preloader.src = activeArtwork.image.src;

        preloader
            .decode()
            // Also switch on load errors so the UI does not get stuck
            .catch(() => undefined)
            .then(() => {
                if (!cancelled) setLoadedArtwork(activeArtwork);
            });

        // When switching quickly, outdated loading operations are discarded
        return () => {
            cancelled = true;
        };
    }, [activeArtwork, loadedArtwork]);

    return loadedArtwork;
};
