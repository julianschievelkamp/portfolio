import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors, queries } from "styles/variables";

// Separates type and link only where both share one line
export const Separator = styled.span`
    display: none;
    margin: 0 0.375rem;
    font-family: "Poppins", sans-serif;
    font-size: 0.875rem;
    color: ${colors.secondary};

    @media ${queries.portrait} {
        display: inline;
    }
`;

// The vertical padding enlarges the touch target to 44px without moving the layout
export const StyledPrintLink = styled(Button)`
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
    padding: 0.75rem 0;
    margin: -0.75rem 0;
    text-align: left;

    p {
        text-decoration: underline;
    }
`;
