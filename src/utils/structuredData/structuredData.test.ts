import { describe, expect, it } from "vitest";

import { pages } from "data/navigationData";
import { siteName, siteUrl } from "data/siteData";

import { getStructuredData, serializeStructuredData } from "./structuredData";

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
            sameAs: [
                "https://www.instagram.com/julianschievelkamp/",
                "https://www.vogue.com/photovogue/photographers/71498",
            ],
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
