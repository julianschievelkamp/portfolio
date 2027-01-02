import type { ReactNode } from "react";
import { usePageContext } from "vike-react/usePageContext";

import { pages } from "data/siteData";
import App from "elements/layout/App/App";
import { ensureTrailingSlash } from "utils/ensureTrailingSlash";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

// Layout persists across routing so the sidebar does not remount
export const Layout = ({ children }: { children: ReactNode }) => {
    const { urlPathname } = usePageContext();
    const current = ensureTrailingSlash(urlPathname);
    const artwork = getRouteArtwork(urlPathname);

    // Artworks open in the lightbox on top of the portfolio
    const page = artwork
        ? pages.portfolio
        : Object.values(pages).find(({ path }) => path === current);

    // Unknown paths (e.g. error pages) get no app layout
    if (!page) {
        return <>{children}</>;
    }

    return (
        <App heading={artwork?.title} page={page}>
            {children}
        </App>
    );
};
