import type { PageContext } from "vike/types";

import { defaultShareImage, siteUrl } from "data/siteData";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

// Preview image for shared links
export function image({ urlPathname }: PageContext) {
    const artwork = getRouteArtwork(urlPathname);

    return artwork ? `${siteUrl}${artwork.image.src}` : defaultShareImage;
}
