import { memo } from "react";

import type { ArtworkData } from "data/artworkData/artworkData";
import Image from "elements/components/Image/Image";
import { thumbnailSize } from "styles/variables";

import { SliderButton, SliderListItem } from "./SliderThumbnail.styles";

interface SliderThumbnailProps {
    index: number;
    isActive: boolean;
    artwork: ArtworkData;
    onSelect: (index: number) => void;
}

// memo: only old and new active thumbnails re-render (callbacks are referentially stable).
const SliderThumbnail = memo(
    ({ index, isActive, artwork, onSelect }: SliderThumbnailProps) => (
        <SliderListItem>
            <SliderButton
                aria-label={`Show ${artwork.title}`}
                onClick={() => onSelect(index)}
                aria-current={isActive}
                // The user navigates with arrow keys instead of tab
                tabIndex={-1}
                $isActive={isActive}
            >
                <Image
                    // Decorative: the button already carries the aria-label, the description is in the portfolio grid
                    alt=""
                    aspectRatio={artwork.aspectRatio}
                    loading="lazy"
                    src={artwork.image.src}
                    srcSet={artwork.image.srcSet}
                    sizes={thumbnailSize}
                    margin={artwork.image.thumbnailMargin}
                    width="100%"
                    fadeInOnLoad
                />
            </SliderButton>
        </SliderListItem>
    ),
);

export default SliderThumbnail;
