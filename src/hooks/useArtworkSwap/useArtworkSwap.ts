import { type RefObject, useEffect } from "react";

import { useMediaQuery } from "hooks/useMediaQuery";
import { useStore } from "hooks/useStore";
import { queries } from "styles/variables";
import { isViewportZoomed } from "utils/isViewportZoomed";

const MIN_SWIPE_DISTANCE = 50;

// Switches relative to the current index; reads the store directly,
// so the listeners are not re-registered on every index change
const showRelative = (offset: number) => {
    const { activeIndex, setActiveIndex } = useStore.getState();

    setActiveIndex(activeIndex + offset);
};

export const useArtworkSwap = (
    lightboxRef: RefObject<HTMLDialogElement | null>,
) => {
    const isMobileLandscape = useMediaQuery(queries.mobileLandscape);
    const lightboxOpen = useStore((state) => state.lightboxOpen);
    const printRequestOpen = useStore((state) => state.printRequestOpen);

    useEffect(() => {
        // The print request needs the arrow keys for its size options and inputs
        if (!lightboxOpen || printRequestOpen) return;

        // Touch coordinates are only read in event handlers and need no rendering
        let touchStart: number | null = null;
        let touchEnd: number | null = null;

        const getPosition = (touch: Touch) =>
            isMobileLandscape ? touch.clientY : touch.clientX;

        const onTouchStart = (e: TouchEvent) => {
            touchEnd = null;

            if (e.touches.length > 1) return;

            touchStart = getPosition(e.touches[0]);
        };

        const onTouchMove = (e: TouchEvent) => {
            if (e.touches.length > 1) {
                touchEnd = null;
                touchStart = null;
            } else {
                touchEnd = getPosition(e.touches[0]);
            }
        };

        const onTouchEnd = () => {
            if (!touchStart || !touchEnd) return;

            if (isViewportZoomed()) return;

            const distance = touchStart - touchEnd;

            if (distance > MIN_SWIPE_DISTANCE) {
                showRelative(1);
            } else if (distance < -MIN_SWIPE_DISTANCE) {
                showRelative(-1);
            }
        };

        // Keys follow the swipe axis: vertical in mobile landscape, horizontal otherwise
        const prevKey = isMobileLandscape ? "ArrowUp" : "ArrowLeft";
        const nextKey = isMobileLandscape ? "ArrowDown" : "ArrowRight";

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== prevKey && e.key !== nextKey) return;

            // Prevent the browser from scrolling with the arrow keys
            e.preventDefault();

            showRelative(e.key === prevKey ? -1 : 1);

            // Always focus the dialog after an image change via keyboard
            lightboxRef.current?.focus({ preventScroll: true });
        };

        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("touchstart", onTouchStart, {
            passive: true,
        });
        document.addEventListener("touchmove", onTouchMove, {
            passive: true,
        });
        document.addEventListener("touchend", onTouchEnd, {
            passive: true,
        });

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("touchstart", onTouchStart);
            document.removeEventListener("touchmove", onTouchMove);
            document.removeEventListener("touchend", onTouchEnd);
        };
    }, [lightboxOpen, printRequestOpen, isMobileLandscape, lightboxRef]);
};
