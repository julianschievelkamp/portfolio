import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledAbout = styled.div`
    max-width: 75rem; // 1200px
    margin: 0 auto;
    padding: 1rem;

    @media ${queries.md} {
        padding: 4rem;
    }
`;
