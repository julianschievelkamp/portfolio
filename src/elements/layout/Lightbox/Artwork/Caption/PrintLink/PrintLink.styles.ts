import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors, queries } from "styles/variables";
import { PINCHING_ATTRIBUTE } from "styles/global";

// Separates type and link only where both share one line
export const Separator = styled.span`
    display: none;
    margin: 0 0.375rem;
    font-family: "Poppins", sans-serif;
    font-size: 0.75rem;
    color: ${colors.tertiary};

    @media ${queries.portrait} {
        display: inline;
    }
`;

export const StyledPrintLink = styled(Button)`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.75rem 0;
    margin: -0.75rem 0;

    html[${PINCHING_ATTRIBUTE}] & {
        pointer-events: none;
    }
`;
