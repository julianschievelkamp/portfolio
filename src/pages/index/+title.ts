import type { PageContext } from "vike/types";

import { pages, siteName } from "data/siteData";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

export function title({ urlPathname }: PageContext) {
    const artwork = getRouteArtwork(urlPathname);

    return artwork ? `${artwork.title} – ${siteName}` : pages.portfolio.title;
}
