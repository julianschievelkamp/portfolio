import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadImage, loadLayers } from "./parallaxLayers";

// Images "load" immediately, unless their source contains "broken"
class FakeImage {
    decoding = "";
    onerror: (() => void) | null = null;
    onload: (() => void) | null = null;
    source = "";

    set src(value: string) {
        this.source = value;
        queueMicrotask(() =>
            value.includes("broken") ? this.onerror?.() : this.onload?.(),
        );
    }
}

const sourceOf = (image: unknown) => (image as FakeImage).source;

describe("loadImage", () => {
    beforeEach(() => {
        vi.stubGlobal("Image", FakeImage);
    });

    it("resolves with the loaded image", async () => {
        const image = await loadImage("/image.jpg");

        expect(sourceOf(image)).toBe("/image.jpg");
        expect(image.decoding).toBe("async");
    });

    it("rejects when the image cannot be loaded", async () => {
        await expect(loadImage("/broken.jpg")).rejects.toThrow(
            "Could not load /broken.jpg",
        );
    });
});

describe("loadLayers", () => {
    beforeEach(() => {
        vi.stubGlobal("Image", FakeImage);
    });

    it("pairs the regular image with its depth map", async () => {
        const layers = await loadLayers("/image.jpg", {
            kind: "single",
            depthMap: "/depth.png",
        });

        expect(
            layers.map(({ image, depth }) => [image, depth].map(sourceOf)),
        ).toEqual([["/image.jpg", "/depth.png"]]);
    });

    it("returns the background first and the foreground on top", async () => {
        const layers = await loadLayers("/image.jpg", {
            kind: "layers",
            background: "/back.jpg",
            backgroundDepthMap: "/back-depth.png",
            foreground: "/front.png",
            foregroundDepthMap: "/front-depth.png",
        });

        expect(
            layers.map(({ image, depth }) => [image, depth].map(sourceOf)),
        ).toEqual([
            ["/back.jpg", "/back-depth.png"],
            ["/front.png", "/front-depth.png"],
        ]);
    });

    it("rejects when one of the images is missing", async () => {
        await expect(
            loadLayers("/image.jpg", {
                kind: "single",
                depthMap: "/broken.png",
            }),
        ).rejects.toThrow();
    });
});
