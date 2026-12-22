import { artworkTypes, type ArtworkData } from "data/artworkData";
import Headline from "elements/components/Headline/Headline";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import { MobileOnly } from "./Header.styles";

interface HeaderProps {
    artwork: ArtworkData;
    showIntro: boolean;
}

const Header = ({ artwork, showIntro }: HeaderProps) => (
    <header>
        <Headline margin="0 0 1rem 0" type="h2">
            Request a print
        </Headline>

        <MobileOnly>
            <Text bold fontSize="0.875rem">
                {artwork.title}, {artwork.year}
            </Text>
            <Text color={colors.secondary} fontSize="0.875rem">
                {artworkTypes[artwork.type]}
            </Text>
        </MobileOnly>

        {showIntro && (
            <Text color={colors.secondary} fontSize="0.875rem">
                Choose a size and I'll get back to you with availability and
                shipping costs. No payment yet.
            </Text>
        )}
    </header>
);

export default Header;
