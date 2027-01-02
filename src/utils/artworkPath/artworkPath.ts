// Relative, as +route.ts is compiled without the path aliases
import { ensureTrailingSlash } from "../ensureTrailingSlash";

const ARTWORK_PATH = /^\/work\/([a-z0-9-]+)\/$/;

export const getArtworkPath = (slug: string) => `/work/${slug}/`;

// Returns the slug of an artwork path, or null for all other paths
export const getArtworkSlug = (pathname: string) =>
    ARTWORK_PATH.exec(ensureTrailingSlash(pathname))?.[1] ?? null;
