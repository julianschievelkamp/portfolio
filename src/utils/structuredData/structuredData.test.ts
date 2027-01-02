import { describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { pages } from "data/siteData";
import { siteName, siteUrl } from "data/siteData";

import {
    getArtworkStructuredData,
    getStructuredData,
    serializeStructuredData,
} from "./structuredData";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);

describe("getStructuredData", () => {
    it("returns a graph with website and person for the portfolio page", () => {
        const data = getStructuredData(pages.portfolio.path);

        expect(data).toMatchObject({ "@context": "https://schema.org" });
        const graph = (data as { "@graph": { "@type": string }[] })["@graph"];
        expect(graph.map((node) => node["@type"])).toEqual([
            "WebSite",
            "Person",
        ]);
    });

    it("links the website publisher to the person", () => {
        const data = getStructuredData(pages.portfolio.path) as {
            "@graph": { publisher?: { "@id": string }; "@id": string }[];
        };
        const [website, person] = data["@graph"];

        expect(website.publisher).toEqual({ "@id": person["@id"] });
    });

    it("returns the person for the about page", () => {
        const data = getStructuredData(pages.about.path);

        expect(data).toMatchObject({
            "@context": "https://schema.org",
            "@type": "Person",
            name: siteName,
            url: `${siteUrl}/`,
            description: pages.about.description,
            sameAs: expect.arrayContaining([expect.any(String)]),
        });
    });

    it("matches paths without trailing slash", () => {
        expect(getStructuredData("/about")).toMatchObject({
            "@type": "Person",
        });
    });

    it("makes relative portrait urls absolute", () => {
        expect(
            getStructuredData(pages.about.path, "/portrait.jpg"),
        ).toMatchObject({ image: `${siteUrl}/portrait.jpg` });
    });

    it("keeps data URIs and external portrait urls untouched", () => {
        const dataUri = "data:image/png;base64,AAAA";
        const external = "https://example.com/portrait.jpg";

        expect(getStructuredData(pages.about.path, dataUri)).toMatchObject({
            image: dataUri,
        });
        expect(getStructuredData(pages.about.path, external)).toMatchObject({
            image: external,
        });
    });

    it("omits the image without a portrait url", () => {
        expect(getStructuredData(pages.about.path)).not.toHaveProperty("image");
    });

    it("returns null for pages without structured data", () => {
        expect(getStructuredData(pages.impressum.path)).toBeNull();
        expect(getStructuredData("/unknown/")).toBeNull();
    });
});

describe("getArtworkStructuredData", () => {
    it("describes the artwork and its creator", () => {
        const artwork = { ...artworkData[0], year: "2018 / 2022" };

        expect(getArtworkStructuredData(artwork)).toMatchObject({
            "@type": "VisualArtwork",
            name: artwork.title,
            url: `${siteUrl}/work/${artwork.slug}/`,
            description: artwork.alt,
            dateCreated: "2018",
            creator: { "@type": "Person", name: siteName },
        });
    });
});

describe("serializeStructuredData", () => {
    it("serializes data as JSON", () => {
        const data = getStructuredData(pages.about.path)!;

        expect(JSON.parse(serializeStructuredData(data))).toEqual(data);
    });

    it("escapes '<' so the script element cannot be closed", () => {
        const data = {
            "@context": "https://schema.org",
            "@graph": [{ "@type": "Person", name: "</script><b>" }],
        };
        const result = serializeStructuredData(
            data as unknown as NonNullable<
                ReturnType<typeof getStructuredData>
            >,
        );

        expect(result).not.toContain("<");
        expect(result).toContain("\\u003c/script>");
    });
});
