import { type ArtworkData, type PrintData } from "data/artworkData/artworkData";
import { pages } from "data/siteData";
import { printFacts } from "data/contentData";
import Link from "elements/components/Link/Link";
import List from "elements/components/List/List";
import Text from "elements/components/Text/Text";

import { StyledPrintDetails } from "./PrintDetails.styles";
import PrintPreview from "../PrintPreview/PrintPreview";

interface PrintDetailsProps {
    artwork: ArtworkData;
    print: PrintData;
}

// Hidden on small screens, where the form shows the artwork instead
const PrintDetails = ({ artwork, print }: PrintDetailsProps) => (
    <StyledPrintDetails aria-label="Print details">
        <PrintPreview artwork={artwork} print={print} />

        <List
            fontSize="0.875rem"
            items={printFacts}
            lineHeight={2}
            listStyleNone
            margin="0 0 1rem 0"
        />

        <Text fontSize="0.875rem" margin="auto 0 0 0">
            <Link href={pages.prints.path} target="_blank">
                Paper, framing & shipping
            </Link>
        </Text>
    </StyledPrintDetails>
);

export default PrintDetails;
