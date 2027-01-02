import { artworkTypes, type ArtworkData } from "data/artworkData/artworkData";
import Text from "elements/components/Text/Text";
import { useMediaQuery } from "hooks/useMediaQuery";
import { colors, queries } from "styles/variables";

import {
    StyledCaption,
    CaptionWrapper,
    TypeLine,
    Year,
} from "./Caption.styles";
import Controls from "./Controls/Controls";
// import PrintLink from "./PrintLink/PrintLink";

interface CaptionProps {
    loadedArtwork: ArtworkData;
}

const Caption = ({ loadedArtwork }: CaptionProps) => {
    // In portrait the info sits above the artwork, so it comes first in the tab order
    const isPortrait = useMediaQuery(queries.portrait);
    const shortType = isPortrait && loadedArtwork.print;

    const controls = <Controls loadedArtwork={loadedArtwork} />;

    return (
        <StyledCaption>
            {!isPortrait && controls}

            <CaptionWrapper>
                <Text fontFamily="playfair">
                    {loadedArtwork.title} <Year>{loadedArtwork.year}</Year>
                </Text>
                <TypeLine>
                    <Text color={colors.secondary} fontSize="0.875rem">
                        {shortType
                            ? loadedArtwork.type
                            : artworkTypes[loadedArtwork.type]}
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
