import type { ArtworkData } from "data/artworkData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { StyledCaption, InfoWrapper, Title, TypeLine } from "./Caption.styles";
import Controls from "./Controls/Controls";
import PrintLink from "./PrintLink/PrintLink";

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
                <TypeLine>
                    <Text color={colors.secondary} fontSize="0.875rem">
                        {loadedArtwork.type}
                    </Text>

                    {loadedArtwork.print && (
                        <PrintLink print={loadedArtwork.print} />
                    )}
                </TypeLine>
            </InfoWrapper>
        </StyledCaption>
    );
};

export default Caption;
