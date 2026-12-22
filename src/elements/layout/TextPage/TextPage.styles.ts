import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledTextPage = styled.div`
    max-width: 48rem; // 768px
    margin: 0 auto;
    padding: 1rem;

    @media ${queries.md} {
        padding: 4rem;
    }

    // Stacked text pages (e.g. translations) always keep the space
    &:has(+ &) {
        padding-bottom: 2rem;
    }

    & + & {
        padding-top: 2rem;
    }
`;
