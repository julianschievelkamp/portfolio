import { styled } from "styled-components";

import { colors, queries } from "styles/variables";

export const StyledPrintDetails = styled.aside`
    display: none;

    @media ${queries.md} {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 2rem;
        background-color: ${colors.background};
    }
`;

export const Figure = styled.figure`
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin: 0;

    img {
        border: 6px solid black;
    }
`;
