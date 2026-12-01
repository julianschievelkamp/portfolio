import { describe, expect, it } from "vitest";

import type { PortfolioItem } from "data/portfolioData";
import { portfolioData as portfolioFixtures } from "data/portfolioFixtures";

import { getActiveMode, isModeSupported } from "./artworkMode";

const getFixture = (predicate: (item: PortfolioItem) => boolean) => {
    const item = portfolioFixtures.find(predicate);
    if (!item) throw new Error("Missing fixture");

    return item;
};

const plain = getFixture((item) => !item.parallax && !item.video);
const withParallax = getFixture((item) => !!item.parallax && !item.video);
const withVideo = getFixture((item) => !item.parallax && !!item.video);
const withBoth: PortfolioItem = { ...withParallax, video: withVideo.video };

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
    it("keeps the selected mode if the item supports it", () => {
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

    it("falls back to still for items without parallax or video", () => {
        expect(getActiveMode(plain, "motion", true)).toBe("still");
        expect(getActiveMode(plain, "depth", true)).toBe("still");
    });

    it("never goes up from the selected mode", () => {
        expect(getActiveMode(withBoth, "still", true)).toBe("still");
        expect(getActiveMode(withBoth, "depth", true)).toBe("depth");
    });
});
