import { describe, expect, it } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { artworkData as artworkFixtures } from "data/artworkData/artworkFixtures";

import { getActiveMode, isModeSupported } from "./artworkMode";

const getFixture = (predicate: (artwork: ArtworkData) => boolean) => {
    const artwork = artworkFixtures.find(predicate);
    if (!artwork) throw new Error("Missing fixture");

    return artwork;
};

const plain = getFixture((artwork) => !artwork.parallax && !artwork.video);
const withParallax = getFixture(
    (artwork) => !!artwork.parallax && !artwork.video,
);
const withVideo = getFixture((artwork) => !artwork.parallax && !!artwork.video);
const withBoth: ArtworkData = { ...withParallax, video: withVideo.video };

describe("isModeSupported", () => {
    it("always supports still", () => {
        expect(isModeSupported(plain, "still")).toBe(true);
    });

    it("supports depth only with parallax data", () => {
        expect(isModeSupported(withParallax, "depth")).toBe(true);
        expect(isModeSupported(plain, "depth")).toBe(false);
    });

    it("supports motion only with a video", () => {
        expect(isModeSupported(withVideo, "motion")).toBe(true);
        expect(isModeSupported(plain, "motion")).toBe(false);
    });
});

describe("getActiveMode", () => {
    it("keeps the selected mode if the artwork supports it", () => {
        expect(getActiveMode(withBoth, "motion", true)).toBe("motion");
        expect(getActiveMode(withParallax, "depth", true)).toBe("depth");
    });

    it("keeps a selected depth even if it needed a permission request", () => {
        expect(getActiveMode(withParallax, "depth", false)).toBe("depth");
    });

    it("falls back from motion to depth if depth works without a click", () => {
        expect(getActiveMode(withParallax, "motion", true)).toBe("depth");
    });

    it("falls back from motion to still if depth needs a permission request", () => {
        expect(getActiveMode(withParallax, "motion", false)).toBe("still");
    });

    it("falls back from depth to motion if the artwork has a video", () => {
        expect(getActiveMode(withVideo, "depth", true)).toBe("motion");
        expect(getActiveMode(withVideo, "depth", false)).toBe("motion");
    });

    it("falls back to still for artworks without parallax or video", () => {
        expect(getActiveMode(plain, "motion", true)).toBe("still");
        expect(getActiveMode(plain, "depth", true)).toBe("still");
    });

    it("never leaves a selected still", () => {
        expect(getActiveMode(withBoth, "still", true)).toBe("still");
        expect(getActiveMode(withVideo, "still", true)).toBe("still");
    });
});
