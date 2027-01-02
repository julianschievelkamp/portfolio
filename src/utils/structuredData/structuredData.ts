import { type ArtworkData, artworkTypes } from "data/artworkData/artworkData";
import { pages } from "data/siteData";
import { siteName, siteUrl } from "data/siteData";
import { getArtworkPath } from "utils/artworkPath/artworkPath";
import { ensureTrailingSlash } from "utils/ensureTrailingSlash";

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

// External profiles of the person
const sameAs = [
    "https://www.instagram.com/julianschievelkamp/",
    "https://www.facebook.com/julian.schievelkamp",
    "https://www.vogue.com/photovogue/photographers/71498",
];

// Relative asset paths are made absolute, data URIs and external URLs remain untouched
const toAbsoluteUrl = (url: string) =>
    url.startsWith("/") ? `${siteUrl}${url}` : url;

const getPerson = (imageUrl?: string) => ({
    "@type": "Person",
    "@id": personId,
    name: siteName,
    url: `${siteUrl}/`,
    jobTitle: "Fine Art Photographer & Visual Artist",
    description: pages.about.description,
    sameAs,
    address: {
        "@type": "PostalAddress",
        addressLocality: "Cologne",
        addressCountry: "DE",
    },
    ...(imageUrl && { image: toAbsoluteUrl(imageUrl) }),
});

const getWebSite = () => ({
    "@type": "WebSite",
    "@id": websiteId,
    url: `${siteUrl}/`,
    name: siteName,
    description: pages.portfolio.description,
    inLanguage: "en",
    publisher: { "@id": personId },
});

// Returns the JSON-LD data for the path, or null if the page needs none (e.g. legal notice)
export const getStructuredData = (pathname: string, portraitUrl?: string) => {
    const path = ensureTrailingSlash(pathname);

    if (path === pages.portfolio.path) {
        return {
            "@context": "https://schema.org",
            "@graph": [getWebSite(), getPerson()],
        };
    }

    if (path === pages.about.path) {
        return { "@context": "https://schema.org", ...getPerson(portraitUrl) };
    }

    return null;
};

export const getArtworkStructuredData = (artwork: ArtworkData) => {
    const url = `${siteUrl}${getArtworkPath(artwork.slug)}`;

    return {
        "@context": "https://schema.org",
        "@type": "VisualArtwork",
        "@id": `${url}#artwork`,
        name: artwork.title,
        url,
        image: toAbsoluteUrl(artwork.image.src),
        description: artwork.alt,
        artform: artworkTypes[artwork.type],
        // Reworked pieces list several years, the first one is the creation
        dateCreated: artwork.year.split(" / ")[0],
        creator: getPerson(),
    };
};

type StructuredData =
    | NonNullable<ReturnType<typeof getStructuredData>>
    | ReturnType<typeof getArtworkStructuredData>;

// "<" is escaped so the content cannot close the surrounding script element prematurely
export const serializeStructuredData = (data: StructuredData) =>
    JSON.stringify(data).replace(/</g, "\\u003c");
