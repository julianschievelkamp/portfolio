import Headline from "elements/components/Headline/Headline";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

interface HeaderProps {
    showIntro: boolean;
}

const Header = ({ showIntro }: HeaderProps) => (
    <header>
        <Headline margin="0 2rem 1rem 0" type="h2">
            Request a print
        </Headline>

        {showIntro && (
            <Text color={colors.secondary} fontSize="0.875rem">
                Choose a size and I'll get back to you with availability and
                shipping costs. No payment yet.
            </Text>
        )}
    </header>
);

export default Header;
