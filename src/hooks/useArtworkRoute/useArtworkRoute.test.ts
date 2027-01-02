import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { useStore } from "hooks/useStore";
import { getArtworkPath } from "utils/artworkPath/artworkPath";

import { useArtworkRoute } from "./useArtworkRoute";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);
vi.mock("vike/client/router", () => ({ navigate }));
vi.mock("vike-react/usePageContext", () => ({
    usePageContext: () => ({ urlPathname: window.location.pathname }),
}));

const paths = artworkData.map(({ slug }) => getArtworkPath(slug));

const renderAt = (path: string) => {
    window.history.replaceState(null, "", path);

    return renderHook(() => useArtworkRoute());
};

const open = (index: number) =>
    act(() => {
        useStore.getState().setActiveIndex(index);
        useStore.getState().setLightboxOpen(true);
    });

const expectPath = (path: string) =>
    waitFor(() => expect(window.location.pathname).toBe(path));

describe("useArtworkRoute", () => {
    beforeEach(() => {
        useStore.setState({ activeIndex: -1, lightboxOpen: false });

        navigate.mockReset();
        // Like Vike, the URL only changes after a delay
        navigate.mockImplementation(
            async (
                url: string,
                options: { overwriteLastHistoryEntry: boolean },
            ) => {
                await new Promise((resolve) => setTimeout(resolve, 10));

                if (options.overwriteLastHistoryEntry) {
                    window.history.replaceState(null, "", url);
                } else {
                    window.history.pushState(null, "", url);
                }
            },
        );
    });

    it("opens the artwork of a direct link without navigating", () => {
        renderAt(paths[1]);

        expect(useStore.getState()).toMatchObject({
            activeIndex: 1,
            lightboxOpen: true,
        });
        expect(navigate).not.toHaveBeenCalled();
    });

    it("keeps the lightbox closed on the portfolio", () => {
        renderAt("/");

        expect(useStore.getState().lightboxOpen).toBe(false);
        expect(navigate).not.toHaveBeenCalled();
    });

    it("adds one history entry for opening and none for swapping", async () => {
        renderAt("/");
        const { length } = window.history;

        open(0);
        await expectPath(paths[0]);

        act(() => useStore.getState().setActiveIndex(1));
        await expectPath(paths[1]);

        expect(window.history.length).toBe(length + 1);
    });

    it("ends at the last artwork when swapping during a navigation", async () => {
        renderAt("/");
        const { length } = window.history;

        open(0);
        act(() => useStore.getState().setActiveIndex(1));
        act(() => useStore.getState().setActiveIndex(2));
        await expectPath(paths[2]);

        expect(useStore.getState().activeIndex).toBe(2);
        expect(navigate).toHaveBeenCalledTimes(2);
        expect(window.history.length).toBe(length + 1);
    });

    it("goes back to the portfolio entry on closing", async () => {
        renderAt("/");
        open(0);
        await expectPath(paths[0]);
        navigate.mockClear();

        act(() => useStore.getState().setLightboxOpen(false));
        await expectPath("/");

        expect(navigate).not.toHaveBeenCalled();
    });

    it("replaces the entry when closing a direct link", async () => {
        renderAt(paths[1]);

        act(() => useStore.getState().setLightboxOpen(false));
        await expectPath("/");

        expect(navigate).toHaveBeenCalledWith("/", {
            keepScrollPosition: true,
            overwriteLastHistoryEntry: true,
        });
    });

    it("closes the lightbox via the back button", async () => {
        const { rerender } = renderAt("/");
        open(0);
        await expectPath(paths[0]);
        rerender();

        act(() => window.history.back());
        await expectPath("/");
        rerender();

        expect(useStore.getState().lightboxOpen).toBe(false);
    });

    it("closes the lightbox when leaving the page", () => {
        const { unmount } = renderAt(paths[1]);

        unmount();

        expect(useStore.getState().lightboxOpen).toBe(false);
        expect(navigate).not.toHaveBeenCalled();
    });
});
