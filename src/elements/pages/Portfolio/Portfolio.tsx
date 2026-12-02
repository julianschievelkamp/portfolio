import { useCallback } from "react";

import { languageData } from "data/languageData";
import { artworkData } from "data/artworkData";
import Headline from "elements/components/Headline/Headline";
import Popup from "elements/layout/Popup/Popup";
import { useStore } from "hooks/useStore";

import { PortfolioGrid, PortfolioSection } from "./Portfolio.styles";
import PortfolioThumbnail from "./PortfolioThumbnail/PortfolioThumbnail";

const Portfolio = () => {
    const setActiveIndex = useStore((state) => state.setActiveIndex);
    const setPopupOpen = useStore((state) => state.setPopupOpen);

    // Referentially stable so the memoized thumbnails do not re-render
    const handleSelect = useCallback(
        (index: number) => {
            setActiveIndex(index);
            setPopupOpen(true);
        },
        [setActiveIndex, setPopupOpen],
    );

    return (
        <>
            <PortfolioSection>
                <Headline type="h2" visuallyHidden>
                    {languageData.portfolio.headline}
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

            <Popup />
        </>
    );
};

export default Portfolio;
