import type { PageContext } from "vike/types";

// Vike compiles this file separately and does not know the path aliases
import { getArtworkSlug } from "../../utils/artworkPath/artworkPath";

// The portfolio and all artworks share one page, so the grid and the lightbox
// stay mounted while the URL changes
export function route({ urlPathname }: PageContext) {
    if (urlPathname === "/") return { routeParams: {} };

    const slug = getArtworkSlug(urlPathname);

    return slug ? { routeParams: { slug } } : false;
}
