import { memo } from "react";

import { artworkTypes, type ArtworkData } from "data/artworkData";
import Image from "elements/components/Image/Image";
import { thumbnailSize } from "styles/variables";

import {
    PortfolioButton,
    PortfolioCaption,
    PortfolioFigure,
} from "./PortfolioThumbnail.styles";

interface PortfolioThumbnailProps {
    index: number;
    artwork: ArtworkData;
    onSelect: (index: number) => void;
}

// memo: no re-render as long as artwork, index and onSelect stay the same.
const PortfolioThumbnail = memo(
    ({ index, artwork, onSelect }: PortfolioThumbnailProps) => (
        <PortfolioFigure>
            <PortfolioButton
                aria-label={`Show ${artwork.title}`}
                onClick={() => onSelect(index)}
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
