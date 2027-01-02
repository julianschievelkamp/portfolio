import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { artworkData } from "data/artworkData/artworkFixtures";

import { useArtworkPreload } from "./useArtworkPreload";

const [first, second, third] = artworkData;

interface PendingDecode {
    src: string;
    resolve: () => void;
    reject: () => void;
}

describe("useArtworkPreload", () => {
    let decodes: PendingDecode[];

    // Every decode() stays pending until the test resolves or rejects it
    beforeEach(() => {
        decodes = [];
        vi.spyOn(HTMLImageElement.prototype, "decode").mockImplementation(
            function (this: HTMLImageElement) {
                return new Promise<void>((resolve, reject) => {
                    decodes.push({ src: this.src, resolve, reject });
                });
            },
        );
    });

    const renderPreload = (initial?: ArtworkData) =>
        renderHook(({ artwork }) => useArtworkPreload(artwork), {
            initialProps: { artwork: initial },
        });

    it("returns the initial artwork without preloading it", () => {
        const { result } = renderPreload(first);

        expect(result.current).toBe(first);
        expect(decodes).toHaveLength(0);
    });

    it("returns nothing while no artwork is given", () => {
        const { result } = renderPreload(undefined);

        expect(result.current).toBeUndefined();
    });

    it("keeps the previous artwork until the new image is decoded", async () => {
        const { result, rerender } = renderPreload(first);

        rerender({ artwork: second });

        expect(result.current).toBe(first);
        expect(decodes).toHaveLength(1);
        expect(decodes[0].src).toContain(second.image.src);

        await act(async () => decodes[0].resolve());

        expect(result.current).toBe(second);
    });

    it("switches even if the image fails to load", async () => {
        const { result, rerender } = renderPreload(first);
        rerender({ artwork: second });

        await act(async () => decodes[0].reject());

        expect(result.current).toBe(second);
    });

    it("discards outdated loading operations when switching quickly", async () => {
        const { result, rerender } = renderPreload(first);
        rerender({ artwork: second });
        rerender({ artwork: third });

        await act(async () => decodes[1].resolve());
        expect(result.current).toBe(third);

        await act(async () => decodes[0].resolve());
        expect(result.current).toBe(third);
    });
});
