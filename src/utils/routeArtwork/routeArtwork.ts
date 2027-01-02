import { artworkData } from "data/artworkData/artworkData";
import { getArtworkSlug } from "utils/artworkPath/artworkPath";

// Returns the artwork that belongs to the path, or undefined for all other pages
export const getRouteArtwork = (pathname: string) => {
    const slug = getArtworkSlug(pathname);

    return slug
        ? artworkData.find((artwork) => artwork.slug === slug)
        : undefined;
};
