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
