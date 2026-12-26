import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledHeader = styled.header`
    display: flex;
    flex-direction: column;
    gap: 1rem;

    > div {
        @media ${queries.md} {
            display: none;
        }
    }
`;
