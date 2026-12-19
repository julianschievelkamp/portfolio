import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { colors, queries } from "styles/variables";

export const StyledPrintDetails = styled.aside`
    display: none;

    @media ${queries.md} {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 2.25rem 2rem;
        background-color: ${colors.placeholder};
    }
`;

export const Thumbnail = styled.div`
    width: 10rem;
    border: 6px solid black;
    background-color: black;
`;

export const DetailsTitle = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
    line-height: 1.3;
`;

// Sits at the bottom of the column
export const PrintsLink = styled(Text)`
    margin-top: auto;
`;

export const FactList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    margin: 0;
    padding: 0;
    list-style: none;
`;
