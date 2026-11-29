import type { PortfolioItem } from "data/portfolioData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";
import { modes } from "hooks/useArtworkModes";

import { StyledCaption, CaptionWrapper, Title } from "./Caption.styles";
import Controls from "./Controls/Controls";

interface CaptionProps {
    loadedItem: PortfolioItem;
    currentMode: (typeof modes)[number];
    setCurrentMode: (mode: (typeof modes)[number]) => void;
}

const Caption = ({ loadedItem, currentMode, setCurrentMode }: CaptionProps) => {
    return (
        <StyledCaption>
            <CaptionWrapper>
                <Title whiteSpace="nowrap">
                    {loadedItem.title}, {loadedItem.year}
                </Title>
                <Text
                    color={colors.secondary}
                    fontSize="0.875rem"
                    whiteSpace="nowrap"
                >
                    {loadedItem.type}
                </Text>
            </CaptionWrapper>

            <Controls
                loadedItem={loadedItem}
                currentMode={currentMode}
                setCurrentMode={setCurrentMode}
            />
        </StyledCaption>
    );
};

export default Caption;
