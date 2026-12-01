import type { PortfolioItem } from "data/portfolioData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { StyledCaption, InfoWrapper, Title } from "./Caption.styles";
import Controls from "./Controls/Controls";

interface CaptionProps {
    loadedItem: PortfolioItem;
}

const Caption = ({ loadedItem }: CaptionProps) => {
    return (
        <StyledCaption>
            <InfoWrapper>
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
            </InfoWrapper>

            <Controls loadedItem={loadedItem} />
        </StyledCaption>
    );
};

export default Caption;
