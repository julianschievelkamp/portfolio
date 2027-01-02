import { fireEvent, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "hooks/useMediaQuery";
import { useStore } from "hooks/useStore";
import { isViewportZoomed } from "utils/isViewportZoomed";

import { useArtworkSwap } from "./useArtworkSwap";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);
vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: vi.fn() }));
vi.mock("utils/isViewportZoomed", () => ({ isViewportZoomed: vi.fn() }));

const touch = (position: number) => ({ clientX: position, clientY: position });

// A swipe from start to end on the axis that is active
const swipe = (start: number, end: number) => {
    fireEvent.touchStart(document, { touches: [touch(start)] });
    fireEvent.touchMove(document, { touches: [touch(end)] });
    fireEvent.touchEnd(document, { touches: [] });
};

const getIndex = () => useStore.getState().activeIndex;

describe("useArtworkSwap", () => {
    let dialog: HTMLDialogElement;

    const renderSwap = () => {
        const lightboxRef = { current: dialog };

        return renderHook(() => useArtworkSwap(lightboxRef));
    };

    beforeEach(() => {
        dialog = document.createElement("dialog");
        useStore.setState({
            activeIndex: 1,
            lightboxOpen: true,
            printRequestOpen: false,
        });
        vi.mocked(useMediaQuery).mockReturnValue(false);
        vi.mocked(isViewportZoomed).mockReturnValue(false);
    });

    it("shows the next artwork on a swipe to the left", () => {
        renderSwap();

        swipe(300, 200);

        expect(getIndex()).toBe(2);
    });

    it("shows the previous artwork on a swipe to the right", () => {
        renderSwap();

        swipe(200, 300);

        expect(getIndex()).toBe(0);
    });

    it("ignores swipes shorter than the minimum distance", () => {
        renderSwap();

        swipe(300, 260);

        expect(getIndex()).toBe(1);
    });

    it("ignores a touch without movement", () => {
        renderSwap();

        fireEvent.touchStart(document, { touches: [touch(300)] });
        fireEvent.touchEnd(document, { touches: [] });

        expect(getIndex()).toBe(1);
    });

    it("ignores gestures with more than one finger", () => {
        renderSwap();

        fireEvent.touchStart(document, { touches: [touch(300)] });
        fireEvent.touchMove(document, { touches: [touch(250), touch(400)] });
        fireEvent.touchMove(document, { touches: [touch(100)] });
        fireEvent.touchEnd(document, { touches: [] });

        expect(getIndex()).toBe(1);
    });

    it("ignores swipes while the viewport is zoomed", () => {
        vi.mocked(isViewportZoomed).mockReturnValue(true);
        renderSwap();

        swipe(300, 200);

        expect(getIndex()).toBe(1);
    });

    it("swipes along the vertical axis in mobile landscape", () => {
        vi.mocked(useMediaQuery).mockReturnValue(true);
        renderSwap();

        fireEvent.touchStart(document, {
            touches: [{ clientX: 200, clientY: 300 }],
        });
        fireEvent.touchMove(document, {
            touches: [{ clientX: 200, clientY: 200 }],
        });
        fireEvent.touchEnd(document, { touches: [] });

        expect(getIndex()).toBe(2);
    });

    it("switches with the horizontal arrow keys and focuses the dialog", () => {
        const focus = vi.spyOn(dialog, "focus");
        renderSwap();

        const notPrevented = fireEvent.keyDown(document, { key: "ArrowRight" });
        expect(notPrevented).toBe(false);
        expect(getIndex()).toBe(2);
        expect(focus).toHaveBeenCalledWith({ preventScroll: true });

        fireEvent.keyDown(document, { key: "ArrowLeft" });
        fireEvent.keyDown(document, { key: "ArrowLeft" });
        expect(getIndex()).toBe(0);
    });

    it("switches with the vertical arrow keys in mobile landscape", () => {
        vi.mocked(useMediaQuery).mockReturnValue(true);
        renderSwap();

        fireEvent.keyDown(document, { key: "ArrowRight" });
        expect(getIndex()).toBe(1);

        fireEvent.keyDown(document, { key: "ArrowDown" });
        expect(getIndex()).toBe(2);

        fireEvent.keyDown(document, { key: "ArrowUp" });
        expect(getIndex()).toBe(1);
    });

    it("leaves other keys to the browser", () => {
        renderSwap();

        const notPrevented = fireEvent.keyDown(document, { key: "ArrowDown" });

        expect(notPrevented).toBe(true);
        expect(getIndex()).toBe(1);
    });

    it("does nothing while the lightbox is closed", () => {
        useStore.setState({ lightboxOpen: false });
        renderSwap();

        fireEvent.keyDown(document, { key: "ArrowRight" });
        swipe(300, 200);

        expect(getIndex()).toBe(1);
    });

    it("does nothing while the print request is open", () => {
        useStore.setState({ printRequestOpen: true });
        renderSwap();

        const notPrevented = fireEvent.keyDown(document, { key: "ArrowRight" });
        swipe(300, 200);

        expect(notPrevented).toBe(true);
        expect(getIndex()).toBe(1);
    });

    it("removes its listeners on unmount", () => {
        const { unmount } = renderSwap();

        unmount();
        fireEvent.keyDown(document, { key: "ArrowRight" });
        swipe(300, 200);

        expect(getIndex()).toBe(1);
    });
});
