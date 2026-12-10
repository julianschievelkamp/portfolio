import { describe, expect, it } from "vitest";

import { getExportLayout, parseAspectRatio } from "./exportLayout";

describe("parseAspectRatio", () => {
    it("divides width by height", () => {
        expect(parseAspectRatio("1/1")).toBe(1);
        expect(parseAspectRatio("2/3")).toBeCloseTo(0.667, 3);
        expect(parseAspectRatio("137/200")).toBeCloseTo(0.685, 3);
    });

    it("rejects invalid values", () => {
        expect(() => parseAspectRatio("2:3")).toThrow();
        expect(() => parseAspectRatio("0/3")).toThrow();
        expect(() => parseAspectRatio("")).toThrow();
    });
});

describe("getExportLayout", () => {
    it("keeps square artworks without margins", () => {
        expect(getExportLayout(1)).toEqual({
            width: 1080,
            height: 1080,
            artwork: { x: 0, y: 0, width: 1080, height: 1080 },
        });
    });

    it("keeps 3:4 artworks without margins", () => {
        expect(getExportLayout(3 / 4)).toEqual({
            width: 1080,
            height: 1440,
            artwork: { x: 0, y: 0, width: 1080, height: 1440 },
        });
    });

    it("places narrower artworks into 3:4 with margins left and right", () => {
        expect(getExportLayout(2 / 3)).toEqual({
            width: 1080,
            height: 1440,
            artwork: { x: 60, y: 0, width: 960, height: 1440 },
        });
    });

    it("places wider artworks into 1.91:1 with margins above and below", () => {
        expect(getExportLayout(3)).toEqual({
            width: 1080,
            height: 566,
            artwork: { x: 0, y: 103, width: 1080, height: 360 },
        });
    });

    it("keeps landscape artworks within the feed formats", () => {
        expect(getExportLayout(3 / 2)).toEqual({
            width: 1080,
            height: 720,
            artwork: { x: 0, y: 0, width: 1080, height: 720 },
        });
    });
});
