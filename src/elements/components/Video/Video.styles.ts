import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { PINCH_SETTLING_ATTRIBUTE, PINCHING_ATTRIBUTE } from "styles/global";
import { colors, transition } from "styles/variables";

export const StyledVideo = styled.video<{
    $isVisible: boolean;
}>`
    cursor: pointer;
    pointer-events: ${({ $isVisible }) => ($isVisible ? "auto" : "none")};
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    transition: opacity 1s;
`;

/* Needs a relative positioned parent */
export const MuteButton = styled(Button)<{
    $isAvailable: boolean;
}>`
    position: absolute;
    right: 1rem;
    bottom: 1rem;
    border-radius: 100px;
    backdrop-filter: blur(8px);
    background-color: ${colors.button};
    transition:
        opacity ${transition.default},
        visibility ${transition.default};
    opacity: ${({ $isAvailable }) => ($isAvailable ? 1 : 0)};
    visibility: ${({ $isAvailable }) => ($isAvailable ? "visible" : "hidden")};

    /* Hidden while the artwork glides back after pinching, so Safari 
       doesn't keep that color for the status bar until the dialog closes */
    html[${PINCHING_ATTRIBUTE}] &,
    html[${PINCH_SETTLING_ATTRIBUTE}] & {
        opacity: 0;
        visibility: hidden;
    }
`;
