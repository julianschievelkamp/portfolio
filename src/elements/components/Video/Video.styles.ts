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
export const PlayButton = styled(Button)<{
    $isAvailable: boolean;
    $isVisible: boolean;
}>`
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    border-radius: 100px;
    backdrop-filter: blur(8px);
    background-color: ${colors.button};
    transition:
        opacity ${transition.default},
        visibility ${transition.default};
    opacity: ${({ $isAvailable, $isVisible }) =>
        $isAvailable && $isVisible ? 1 : 0};
    visibility: ${({ $isAvailable }) => ($isAvailable ? "visible" : "hidden")};

    &:focus-visible {
        opacity: 1;
    }

    /* Hidden while the artwork glides back after pinching. Otherwise the button
       reappears at the top edge on the black background, and Safari keeps that color
       for the status bar until the dialog closes */
    html[${PINCHING_ATTRIBUTE}] &,
    html[${PINCH_SETTLING_ATTRIBUTE}] & {
        transition:
            opacity ${transition.fast},
            visibility ${transition.fast};
        opacity: 0;
        visibility: hidden;
    }
`;
