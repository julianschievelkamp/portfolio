import type { ArtworkData } from "data/artworkData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { StyledCaption, InfoWrapper, Title } from "./Caption.styles";
import Controls from "./Controls/Controls";

interface CaptionProps {
    loadedArtwork: ArtworkData;
}

const Caption = ({ loadedArtwork }: CaptionProps) => {
    return (
        <StyledCaption>
            <InfoWrapper>
                <Title whiteSpace="nowrap">
                    {loadedArtwork.title}, {loadedArtwork.year}
                </Title>
                <Text
                    color={colors.secondary}
                    fontSize="0.875rem"
                    whiteSpace="nowrap"
                >
                    {loadedArtwork.type}
                </Text>
            </InfoWrapper>

            <Controls loadedArtwork={loadedArtwork} />
        </StyledCaption>
    );
};

export default Caption;
