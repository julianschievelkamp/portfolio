import type { PrintData } from "data/artworkData/artworkData";
import Icon from "elements/components/Icon/Icon";
import Text from "elements/components/Text/Text";
import { useStore } from "hooks/useStore";
import { formatPrice, getStartingPrice } from "utils/printPrice/printPrice";

import { Separator, StyledPrintLink } from "./PrintLink.styles";

interface PrintLinkProps {
    print: PrintData;
}

const PrintLink = ({ print }: PrintLinkProps) => {
    const setPrintRequestOpen = useStore((state) => state.setPrintRequestOpen);

    const startingPrice = getStartingPrice(print);

    if (startingPrice === null) return null;

    return (
        <>
            <Separator aria-hidden="true">•</Separator>

            <StyledPrintLink
                aria-haspopup="dialog"
                onClick={() => setPrintRequestOpen(true)}
            >
                <Text fontSize="0.875rem" textAlign="left" underline>
                    print from {formatPrice(startingPrice)}
                </Text>
                <Icon color="black" name="arrowRight" size="0.75rem" />
            </StyledPrintLink>
        </>
    );
};

export default PrintLink;
