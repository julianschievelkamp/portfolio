import { styled } from "styled-components";

import { queries } from "styles/variables";

export const MobileOnly = styled.div`
    margin-bottom: 1rem;

    @media ${queries.md} {
        display: none;
    }
`;
