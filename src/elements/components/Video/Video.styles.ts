import { styled } from "styled-components";

import { queries } from "styles/variables";

export const StyledVideo = styled.video<{
    $isVisible: boolean;
}>`
    cursor: pointer;
    pointer-events: ${({ $isVisible }) => ($isVisible ? "auto" : "none")};
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    transition: opacity 1s;

    /* A fade is no motion, so it is exempt from the global reduced motion rule */
    @media ${queries.motionReduced} {
        transition-duration: 1s !important;
    }
`;
