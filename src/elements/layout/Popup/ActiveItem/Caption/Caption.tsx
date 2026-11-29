import type { PortfolioItem } from "data/portfolioData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { FigCaption, Title } from "./Caption.styles";

interface CaptionProps {
    loadedItem: PortfolioItem;
}

const Caption = ({ loadedItem }: CaptionProps) => {
    return (
        <FigCaption>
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
        </FigCaption>
    );
};

export default Caption;
