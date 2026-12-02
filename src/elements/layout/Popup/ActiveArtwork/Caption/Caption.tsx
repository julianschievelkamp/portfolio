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
            <Controls loadedArtwork={loadedArtwork} />

            <InfoWrapper>
                <Title>
                    {loadedArtwork.title}, {loadedArtwork.year}
                </Title>
                <Text color={colors.secondary} fontSize="0.875rem">
                    {loadedArtwork.type}
                </Text>
            </InfoWrapper>
        </StyledCaption>
    );
};

export default Caption;
