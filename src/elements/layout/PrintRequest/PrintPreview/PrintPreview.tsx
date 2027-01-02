import {
    artworkTypes,
    type ArtworkData,
    type PrintData,
} from "data/artworkData/artworkData";
import Text from "elements/components/Text/Text";
import Image from "elements/components/Image/Image";
import { colors } from "styles/variables";

import { Figure, StyledPrintPreview, Year } from "./PrintPreview.styles";

interface PrintPreviewProps {
    artwork: ArtworkData;
    print: PrintData;
}

const PrintPreview = ({ artwork, print }: PrintPreviewProps) => (
    <StyledPrintPreview>
        <Figure>
            <Image
                alt={artwork.alt}
                aspectRatio="1/1"
                fadeInOnLoad
                loading="lazy"
                src={print.preview}
                width="100%"
            />
            <figcaption>
                <Text color={colors.secondary} fontSize="0.75rem">
                    medium size, framed
                </Text>
            </figcaption>
        </Figure>

        <div>
            <Text bold fontSize="0.875rem">
                {artwork.title} <Year>{artwork.year}</Year>
            </Text>
            <Text color={colors.secondary} fontSize="0.875rem">
                {artworkTypes[artwork.type]}
            </Text>
        </div>
    </StyledPrintPreview>
);

export default PrintPreview;
