import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { useArtworkNeighbors } from "hooks/useArtworkNeighbors/useArtworkNeighbors";
import { useArtworkPreload } from "hooks/useArtworkPreload/useArtworkPreload";
import { useStore } from "hooks/useStore";

import { useArtworkLoad } from "./useArtworkLoad";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);
// Preloading is tested in its own hooks, here only the reveal logic matters
vi.mock("hooks/useArtworkPreload/useArtworkPreload", () => ({
    useArtworkPreload: vi.fn(),
}));
vi.mock("hooks/useArtworkNeighbors/useArtworkNeighbors", () => ({
    useArtworkNeighbors: vi.fn(),
}));

const { pageContext } = vi.hoisted(() => ({
    pageContext: { urlPathname: "/" },
}));

vi.mock("vike-react/usePageContext", () => ({
    usePageContext: () => pageContext,
}));

const [photo, video, third] = artworkData;

// Renders the hook and reports the image of the displayed artwork as loaded
const renderRevealed = async () => {
    const hook = renderHook(() => useArtworkLoad());
    act(() => hook.result.current.setLoadedImage(video.image.src));
    await waitFor(() =>
        expect(hook.result.current.isArtworkRevealed).toBe(true),
    );

    return hook;
};

describe("useArtworkLoad", () => {
    beforeEach(() => {
        pageContext.urlPathname = "/";
        useStore.setState({ activeIndex: 1, lightboxOpen: true });
        vi.mocked(useArtworkPreload).mockReturnValue(video);
    });

    it("preloads the active artwork and returns the loaded one", () => {
        vi.mocked(useArtworkPreload).mockReturnValue(photo);
        const { result } = renderHook(() => useArtworkLoad());

        expect(useArtworkPreload).toHaveBeenCalledWith(video);
        expect(result.current.loadedArtwork).toBe(photo);
    });

    it("falls back to the artwork of the URL while none is active", () => {
        useStore.setState({ activeIndex: -1, lightboxOpen: false });
        pageContext.urlPathname = `/work/${third.slug}/`;
        renderHook(() => useArtworkLoad());

        expect(useArtworkPreload).toHaveBeenLastCalledWith(third);
    });

    it("stays hidden until the image of the loaded artwork has loaded", async () => {
        const { result } = renderHook(() => useArtworkLoad());
        expect(result.current.isArtworkRevealed).toBe(false);

        act(() => result.current.setLoadedImage(video.image.src));

        await waitFor(() =>
            expect(result.current.isArtworkRevealed).toBe(true),
        );
    });

    it("ignores loaded images of other artworks", async () => {
        const { result } = renderHook(() => useArtworkLoad());

        act(() => result.current.setLoadedImage(photo.image.src));

        await new Promise((resolve) => requestAnimationFrame(resolve));
        expect(result.current.isArtworkRevealed).toBe(false);
    });

    it("stays hidden while the selected artwork is still being preloaded", async () => {
        vi.mocked(useArtworkPreload).mockReturnValue(photo);
        const { result } = renderHook(() => useArtworkLoad());

        act(() => result.current.setLoadedImage(photo.image.src));

        await new Promise((resolve) => requestAnimationFrame(resolve));
        expect(result.current.isArtworkRevealed).toBe(false);
    });

    it("stays hidden while the lightbox is closed", async () => {
        useStore.setState({ lightboxOpen: false });
        const { result } = renderHook(() => useArtworkLoad());

        act(() => result.current.setLoadedImage(video.image.src));

        await new Promise((resolve) => requestAnimationFrame(resolve));
        expect(result.current.isArtworkRevealed).toBe(false);
    });

    it("hides on closing and reveals again on the next opening", async () => {
        const { result } = await renderRevealed();

        act(() => useStore.setState({ lightboxOpen: false }));
        expect(result.current.isArtworkRevealed).toBe(false);

        // The image is already loaded, so there is no further load event
        act(() => useStore.setState({ lightboxOpen: true }));
        expect(result.current.isArtworkRevealed).toBe(false);
        await waitFor(() =>
            expect(result.current.isArtworkRevealed).toBe(true),
        );
    });

    it("stays revealed while navigating between artworks", async () => {
        const { result } = await renderRevealed();

        // The next artwork is still being preloaded, so the previous one stays
        act(() => useStore.setState({ activeIndex: 2 }));

        expect(result.current.isArtworkRevealed).toBe(true);
        expect(result.current.isArtworkShown).toBe(true);
        expect(result.current.loadedArtwork).toBe(video);
        expect(useArtworkPreload).toHaveBeenLastCalledWith(third);
    });

    it("does not show the previous artwork when reopening with another one", async () => {
        const { result, rerender } = await renderRevealed();
        act(() => useStore.setState({ lightboxOpen: false }));
        expect(result.current.isArtworkShown).toBe(false);

        // The new artwork is still being preloaded, so the previous one is still loaded
        act(() => useStore.setState({ activeIndex: 2, lightboxOpen: true }));
        expect(result.current.loadedArtwork).toBe(video);
        expect(result.current.isArtworkShown).toBe(false);

        vi.mocked(useArtworkPreload).mockReturnValue(third);
        rerender();
        expect(result.current.isArtworkShown).toBe(true);
    });

    it("shows the same artwork again when reopening", async () => {
        const { result } = await renderRevealed();

        act(() => useStore.setState({ lightboxOpen: false }));
        act(() => useStore.setState({ lightboxOpen: true }));

        expect(result.current.isArtworkShown).toBe(true);
    });

    it("preloads the neighbors only once the artwork is ready", async () => {
        const { result } = renderHook(() => useArtworkLoad());
        expect(useArtworkNeighbors).toHaveBeenLastCalledWith(1, false);

        act(() => result.current.setLoadedImage(video.image.src));

        expect(useArtworkNeighbors).toHaveBeenLastCalledWith(1, true);
    });
});
