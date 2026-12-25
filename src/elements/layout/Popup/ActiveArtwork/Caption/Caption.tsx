import { artworkTypes, type ArtworkData } from "data/artworkData";
import Text from "elements/components/Text/Text";
import { useMediaQuery } from "hooks/useMediaQuery";
import { colors, queries } from "styles/variables";

import { StyledCaption, CaptionWrapper, TypeLine } from "./Caption.styles";
import Controls from "./Controls/Controls";
// import PrintLink from "./PrintLink/PrintLink";

interface CaptionProps {
    loadedArtwork: ArtworkData;
}

const Caption = ({ loadedArtwork }: CaptionProps) => {
    // In portrait the info sits above the artwork, so it comes first in the tab order
    const isPortrait = useMediaQuery(queries.portrait);

    const controls = <Controls loadedArtwork={loadedArtwork} />;

    return (
        <StyledCaption>
            {!isPortrait && controls}

            <CaptionWrapper>
                <Text fontFamily="playfair">
                    {loadedArtwork.title}, {loadedArtwork.year}
                </Text>
                <TypeLine>
                    <Text color={colors.secondary} fontSize="0.875rem">
                        {/* TODO after deployment */}
                        {/* {isPortrait
                            ? loadedArtwork.type
                            : artworkTypes[loadedArtwork.type]} */}
                        {artworkTypes[loadedArtwork.type]}
                    </Text>

                    {/* TODO after deployment */}
                    {/* {loadedArtwork.print && (
                        <PrintLink print={loadedArtwork.print} />
                    )} */}
                </TypeLine>
            </CaptionWrapper>

            {isPortrait && controls}
        </StyledCaption>
    );
};

export default Caption;
