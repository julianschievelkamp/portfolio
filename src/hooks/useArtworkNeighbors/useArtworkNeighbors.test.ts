import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";

import { useArtworkNeighbors } from "./useArtworkNeighbors";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);

const [first, second, third] = artworkData;

describe("useArtworkNeighbors", () => {
    let preloaded: string[];

    // Records every image source that is assigned for preloading
    beforeEach(() => {
        preloaded = [];
        vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(
            (src: string) => {
                preloaded.push(src);
            },
        );
    });

    it("preloads nothing while disabled", () => {
        renderHook(() => useArtworkNeighbors(1, false));

        expect(preloaded).toEqual([]);
    });

    it("preloads nothing while no artwork is selected", () => {
        renderHook(() => useArtworkNeighbors(-1, true));

        expect(preloaded).toEqual([]);
    });

    it("preloads the previous and the next artwork", () => {
        renderHook(() => useArtworkNeighbors(1, true));

        expect(preloaded).toEqual([first.image.src, third.image.src]);
    });

    it("wraps around at the start and the end of the list", () => {
        const { rerender } = renderHook(
            ({ index }) => useArtworkNeighbors(index, true),
            { initialProps: { index: 0 } },
        );
        expect(preloaded).toEqual([third.image.src, second.image.src]);

        preloaded = [];
        rerender({ index: 2 });

        expect(preloaded).toEqual([second.image.src, first.image.src]);
    });

    it("starts preloading once it becomes enabled", () => {
        const { rerender } = renderHook(
            ({ enabled }) => useArtworkNeighbors(1, enabled),
            { initialProps: { enabled: false } },
        );

        rerender({ enabled: true });

        expect(preloaded).toEqual([first.image.src, third.image.src]);
    });
});
