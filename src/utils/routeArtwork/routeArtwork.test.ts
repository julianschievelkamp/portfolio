import { describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { getArtworkPath } from "utils/artworkPath/artworkPath";

import { getRouteArtwork } from "./routeArtwork";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);

describe("getRouteArtwork", () => {
    it("returns the artwork of the path", () => {
        expect(getRouteArtwork(getArtworkPath(artworkData[1].slug))).toBe(
            artworkData[1],
        );
    });

    it.each(["/", "/about/", getArtworkPath("unknown")])(
        "returns undefined for %s",
        (path) => {
            expect(getRouteArtwork(path)).toBeUndefined();
        },
    );
});
