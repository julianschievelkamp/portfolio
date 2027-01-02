import { useCallback } from "react";

import { contentData } from "data/contentData";
import { artworkData } from "data/artworkData/artworkData";
import Headline from "elements/components/Headline/Headline";
import Lightbox from "elements/layout/Lightbox/Lightbox";
import { useArtworkRoute } from "hooks/useArtworkRoute/useArtworkRoute";
import { useStore } from "hooks/useStore";
import PrintRequest from "elements/layout/PrintRequest/PrintRequest";

import { PortfolioGrid, PortfolioSection } from "./Portfolio.styles";
import PortfolioThumbnail from "./PortfolioThumbnail/PortfolioThumbnail";

const Portfolio = () => {
    useArtworkRoute();

    const setActiveIndex = useStore((state) => state.setActiveIndex);
    const setLightboxOpen = useStore((state) => state.setLightboxOpen);

    // Referentially stable so the memoized thumbnails do not re-render
    const handleSelect = useCallback(
        (index: number) => {
            setActiveIndex(index);
            setLightboxOpen(true);
        },
        [setActiveIndex, setLightboxOpen],
    );

    return (
        <>
            <PortfolioSection>
                <Headline type="h2" visuallyHidden>
                    {contentData.portfolio.headline}
                </Headline>
                <PortfolioGrid>
                    {artworkData.map((artwork, index) => (
                        <PortfolioThumbnail
                            key={artwork.title}
                            index={index}
                            artwork={artwork}
                            onSelect={handleSelect}
                        />
                    ))}
                </PortfolioGrid>
            </PortfolioSection>

            <Lightbox />

            <PrintRequest />
        </>
    );
};

export default Portfolio;
