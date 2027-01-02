import { PrintData, type ArtworkData } from "data/artworkData/artworkData";
import Headline from "elements/components/Headline/Headline";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { StyledHeader } from "./Header.styles";
import PrintPreview from "../../PrintPreview/PrintPreview";

interface HeaderProps {
    artwork: ArtworkData;
    print: PrintData;
    showIntro: boolean;
}

const Header = ({ artwork, print, showIntro }: HeaderProps) => (
    <StyledHeader>
        <Headline type="h2">Request a print</Headline>

        <PrintPreview artwork={artwork} print={print} />

        {showIntro && (
            <Text color={colors.secondary} fontSize="0.875rem">
                Choose a size and I'll get back to you with availability and
                shipping costs. No payment yet.
            </Text>
        )}
    </StyledHeader>
);

export default Header;
