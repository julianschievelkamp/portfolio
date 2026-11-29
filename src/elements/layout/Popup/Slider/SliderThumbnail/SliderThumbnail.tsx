import { memo } from "react";

import type { PortfolioItem } from "data/portfolioData";
import Image from "elements/components/Image/Image";
import { thumbnailSize } from "styles/variables";

import { SliderItem, SliderListItem } from "./SliderThumbnail.styles";

interface SliderThumbnailProps {
    index: number;
    isActive: boolean;
    item: PortfolioItem;
    onSelect: (index: number) => void;
}

// memo: only old and new active thumbnails re-render (callbacks are referentially stable).
const SliderThumbnail = memo(
    ({ index, isActive, item, onSelect }: SliderThumbnailProps) => (
        <SliderListItem>
            <SliderItem
                aria-label={`Show ${item.title}`}
                onClick={() => onSelect(index)}
                aria-current={isActive}
                // The user navigates with arrow keys instead of tab
                tabIndex={-1}
                $isActive={isActive}
            >
                <Image
                    // Decorative: the button already carries the aria-label, the description is in the portfolio grid
                    alt=""
                    aspectRatio={item.aspectRatio}
                    loading="lazy"
                    src={item.image.src}
                    srcSet={item.image.srcSet}
                    sizes={thumbnailSize}
                    margin={item.image.thumbnailMargin}
                    width="100%"
                    fadeInOnLoad
                />
            </SliderItem>
        </SliderListItem>
    ),
);

export default SliderThumbnail;
