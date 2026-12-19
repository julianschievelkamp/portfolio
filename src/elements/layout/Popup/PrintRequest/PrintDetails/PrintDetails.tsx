import type { ArtworkData } from "data/artworkData";
import { printFacts } from "data/printData";
import Image from "elements/components/Image/Image";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import {
    DetailsTitle,
    FactList,
    StyledPrintDetails,
    Thumbnail,
} from "./PrintDetails.styles";

interface PrintDetailsProps {
    artwork: ArtworkData;
}

// Hidden on small screens, where the form names the artwork instead
const PrintDetails = ({ artwork }: PrintDetailsProps) => (
    <StyledPrintDetails aria-label="Print details">
        <Thumbnail>
            <Image
                alt={artwork.alt}
                aspectRatio={artwork.aspectRatio}
                loading="lazy"
                sizes="10rem"
                src={artwork.image.src}
                srcSet={artwork.image.srcSet}
                width="100%"
            />
        </Thumbnail>

        <div>
            <DetailsTitle fontSize="1.125rem">
                {artwork.title}, {artwork.year}
            </DetailsTitle>
            <Text color={colors.secondary} fontSize="0.875rem">
                {artwork.type}
            </Text>
        </div>

        <FactList>
            {printFacts.map((fact) => (
                <li key={fact}>
                    <Text fontSize="0.875rem">{fact}</Text>
                </li>
            ))}
        </FactList>
    </StyledPrintDetails>
);

export default PrintDetails;
