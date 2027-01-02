import { useEffect, useRef } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";

import { artworkData } from "data/artworkData/artworkData";
import { pages } from "data/siteData";
import { useStore } from "hooks/useStore";
import { getArtworkPath, getArtworkSlug } from "utils/artworkPath/artworkPath";
import { ensureTrailingSlash } from "utils/ensureTrailingSlash";

const portfolioPath = pages.portfolio.path;

const getCurrentPath = () => ensureTrailingSlash(window.location.pathname);

// The path that belongs to the current state of the lightbox
const getTargetPath = () => {
    const { activeIndex, lightboxOpen } = useStore.getState();
    const artwork = artworkData[activeIndex];

    return lightboxOpen && artwork
        ? getArtworkPath(artwork.slug)
        : portfolioPath;
};

const goBack = () =>
    new Promise<void>((resolve) => {
        window.addEventListener("popstate", () => resolve(), { once: true });
        window.history.back();
    });

// Keeps the lightbox and the URL in sync. The store reacts immediately and the URL
// follows, so quick swipes are never slowed down or lost.
export const useArtworkRoute = () => {
    const { urlPathname } = usePageContext();
    const slug = getArtworkSlug(urlPathname);

    const isSyncing = useRef(false);

    // URL to store: direct links and the back and forward buttons
    useEffect(() => {
        // The URL change was caused by the store itself
        if (isSyncing.current) return;

        const index = artworkData.findIndex((artwork) => artwork.slug === slug);
        const { activeIndex, lightboxOpen } = useStore.getState();

        if (index < 0) {
            if (lightboxOpen) useStore.getState().setLightboxOpen(false);
        } else if (!lightboxOpen || activeIndex !== index) {
            // One update, as the URL would otherwise follow the state in between
            useStore.setState({
                activeIndex: index,
                lightboxOpen: true,
                printRequestOpen: false,
            });
        }
    }, [slug]);

    // Store to URL: opening, swapping and closing
    useEffect(() => {
        let isMounted = true;
        // The previous history entry is the portfolio, so closing can go back to it
        let hasPortfolioEntry = false;

        const syncUrl = async () => {
            if (isSyncing.current) return;

            isSyncing.current = true;

            try {
                // One navigation at a time; changes made meanwhile are picked up afterwards
                while (isMounted && getCurrentPath() !== getTargetPath()) {
                    const target = getTargetPath();
                    const isOpening = getCurrentPath() === portfolioPath;

                    if (target === portfolioPath && hasPortfolioEntry) {
                        hasPortfolioEntry = false;
                        await goBack();
                    } else {
                        await navigate(target, {
                            keepScrollPosition: true,
                            overwriteLastHistoryEntry: !isOpening,
                        });

                        if (isOpening) hasPortfolioEntry = true;
                    }
                }
            } finally {
                isSyncing.current = false;
            }
        };

        const unsubscribe = useStore.subscribe((state, previous) => {
            if (
                state.activeIndex !== previous.activeIndex ||
                state.lightboxOpen !== previous.lightboxOpen
            ) {
                void syncUrl();
            }
        });

        const onPopState = () => {
            if (!isSyncing.current) hasPortfolioEntry = false;
        };

        window.addEventListener("popstate", onPopState);

        return () => {
            isMounted = false;
            unsubscribe();
            window.removeEventListener("popstate", onPopState);

            // Leaving the page with an open lightbox must not keep the next page locked
            useStore.getState().setLightboxOpen(false);
        };
    }, []);
};
