import { describe, expect, it } from "vitest";

import { siteUrl } from "data/siteData";
import { getArtworkPath, getArtworkSlug } from "utils/artworkPath/artworkPath";

import sitemap from "../../../public/sitemap.txt?raw";
import { artworkData } from "./artworkData";

const slugs = artworkData.map(({ slug }) => slug);

describe("artworkData", () => {
    it("has a unique and valid slug for every artwork", () => {
        expect(new Set(slugs).size).toBe(slugs.length);

        slugs.forEach((slug) =>
            expect(getArtworkSlug(getArtworkPath(slug))).toBe(slug),
        );
    });

    it("is completely listed in the sitemap", () => {
        const artworkUrls = sitemap
            .split("\n")
            .filter((url) => url.startsWith(`${siteUrl}/work/`));

        expect(artworkUrls).toEqual(
            slugs.map((slug) => `${siteUrl}${getArtworkPath(slug)}`),
        );
    });
});
