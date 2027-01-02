import type { PageContext } from "vike/types";

import { artworkTypes } from "data/artworkData/artworkData";
import { pages, siteName } from "data/siteData";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

export function description({ urlPathname }: PageContext) {
    const artwork = getRouteArtwork(urlPathname);

    return artwork
        ? `${artwork.title} (${artwork.year}), ${artworkTypes[artwork.type]} by ${siteName}. ${artwork.alt}`
        : pages.portfolio.description;
}
