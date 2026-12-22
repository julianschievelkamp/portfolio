import { artworkTypes, type ArtworkData } from "data/artworkData";
import { pages } from "data/siteData";
import { printFacts } from "data/contentData";
import Link from "elements/components/Link/Link";
import List from "elements/components/List/List";
import Text from "elements/components/Text/Text";
import { colors, thumbnailSize } from "styles/variables";

import { Figure, StyledPrintDetails } from "./PrintDetails.styles";
import Image from "elements/components/Image/Image";

interface PrintDetailsProps {
    artwork: ArtworkData;
}

// Hidden on small screens, where the form names the artwork instead
const PrintDetails = ({ artwork }: PrintDetailsProps) => (
    <StyledPrintDetails aria-label="Print details">
        <Figure>
            <Image
                alt={artwork.alt}
                aspectRatio={artwork.aspectRatio}
                loading="lazy"
                sizes={thumbnailSize}
                src={artwork.image.src}
                srcSet={artwork.image.srcSet}
                width="10rem"
            />
            <figcaption>
                <Text fontFamily="playfair">
                    {artwork.title}, {artwork.year}
                </Text>
                <Text color={colors.secondary} fontSize="0.875rem">
                    {artworkTypes[artwork.type]}
                </Text>
            </figcaption>
        </Figure>

        <List
            fontSize="0.875rem"
            items={printFacts}
            lineHeight={2}
            listStyleNone
        />

        <Text fontSize="0.875rem" margin="auto 0 0 0">
            <Link href={pages.prints.path} target="_blank">
                Paper, framing & shipping
            </Link>
        </Text>
    </StyledPrintDetails>
);

export default PrintDetails;
