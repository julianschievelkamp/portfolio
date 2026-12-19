import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledTextPage = styled.section`
    max-width: 768px;
    margin: 0 auto;
    padding: 1rem;

    @media ${queries.md} {
        padding: 4rem;
    }
`;

// Looks like bold body text
export const SectionHeadline = styled.h2`
    margin: 0 0 1rem;
    font-family: "Poppins", sans-serif;
    font-weight: bold;
    font-size: 1rem;
    line-height: 1.5;
    color: black;
`;

export const List = styled.ul`
    margin: 0 0 1rem;
    padding-left: 1.25rem;
`;
