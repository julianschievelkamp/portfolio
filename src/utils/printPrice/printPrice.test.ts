import { describe, expect, it } from "vitest";

import { formatPrice, formatSize, getStartingPrice } from "./printPrice";

describe("getStartingPrice", () => {
    it("returns the lowest price regardless of the order of sizes", () => {
        expect(
            getStartingPrice({
                sizes: [
                    { width: 60, height: 80, price: 540, edition: 5 },
                    { width: 30, height: 40, price: 180, edition: 25 },
                    { width: 45, height: 60, price: 320, edition: 10 },
                ],
            }),
        ).toBe(180);
    });

    it("returns null without sizes", () => {
        expect(getStartingPrice({ sizes: [] })).toBeNull();
    });
});

describe("formatPrice", () => {
    it("formats whole euros with the euro sign in front", () => {
        expect(formatPrice(180)).toBe("€180");
    });

    it("groups thousands and drops decimals", () => {
        expect(formatPrice(1250)).toBe("€1,250");
        expect(formatPrice(99.5)).toBe("€100");
    });
});

describe("formatSize", () => {
    it("puts the width before the height", () => {
        expect(
            formatSize({ width: 30, height: 40, price: 180, edition: 25 }),
        ).toBe("30 × 40 cm");
    });
});
