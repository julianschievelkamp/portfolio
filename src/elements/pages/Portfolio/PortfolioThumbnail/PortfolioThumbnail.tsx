import { memo, type MouseEvent } from "react";

import { artworkTypes, type ArtworkData } from "data/artworkData/artworkData";
import Image from "elements/components/Image/Image";
import { thumbnailSize } from "styles/variables";
import { getArtworkPath } from "utils/artworkPath/artworkPath";

import {
    PortfolioCaption,
    PortfolioFigure,
    PortfolioLink,
} from "./PortfolioThumbnail.styles";

interface PortfolioThumbnailProps {
    index: number;
    artwork: ArtworkData;
    onSelect: (index: number) => void;
}

// Opening in a new tab or window is left to the browser
const isPlainClick = (event: MouseEvent) =>
    event.button === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey;

// memo: no re-render as long as artwork, index and onSelect stay the same.
const PortfolioThumbnail = memo(
    ({ index, artwork, onSelect }: PortfolioThumbnailProps) => (
        <PortfolioFigure>
            <PortfolioLink
                aria-label={`Show ${artwork.title}`}
                href={getArtworkPath(artwork.slug)}
                // Otherwise Safari skips links when navigating with tab
                tabIndex={0}
                onClick={(event) => {
                    if (!isPlainClick(event)) return;

                    // The lightbox opens immediately and updates the URL itself,
                    // so neither the browser nor Vike may follow the link
                    event.preventDefault();
                    event.stopPropagation();

                    onSelect(index);
                }}
            />

            <Image
                alt={artwork.alt}
                aspectRatio={artwork.aspectRatio}
                fadeInOnLoad
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index < 12 ? "eager" : "lazy"}
                margin={artwork.image.thumbnailMargin}
                sizes={thumbnailSize}
                src={artwork.image.src}
                srcSet={artwork.image.srcSet}
                width="100%"
            />

            <PortfolioCaption>{`${artwork.title}, ${artwork.year} – ${artworkTypes[artwork.type]}`}</PortfolioCaption>
        </PortfolioFigure>
    ),
);

export default PortfolioThumbnail;
