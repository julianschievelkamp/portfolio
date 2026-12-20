import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledTextPage = styled.div`
    max-width: 48rem; // 768px
    margin: 0 auto;
    padding: 1rem;

    @media ${queries.md} {
        padding: 4rem;
    }
`;
