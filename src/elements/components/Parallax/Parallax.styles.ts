import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { PINCH_SETTLING_ATTRIBUTE, PINCHING_ATTRIBUTE } from "styles/global";
import { colors, transition } from "styles/variables";

export const ParallaxCanvas = styled.canvas<{ $isVisible: boolean }>`
    pointer-events: none;
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
`;

/* Needs a relative positioned parent */
export const EnableTiltButton = styled(Button)`
    position: absolute;
    left: 50%;
    bottom: 1rem;
    transform: translateX(-50%);
    min-height: 44px;
    padding: 0.625rem 1.25rem;
    border-radius: 100px;
    backdrop-filter: blur(8px);
    background-color: ${colors.playButton};
    color: white;
    font-family: "Poppins", sans-serif;
    font-size: 0.875rem;
    font-weight: bold;
    white-space: nowrap;
    transition:
        opacity ${transition.default},
        visibility ${transition.default};

    &:focus-visible {
        outline: 2px solid ${colors.highlight};
        outline-offset: 2px;
    }

    /* Hidden during pinch zoom, like the play button */
    html[${PINCHING_ATTRIBUTE}] &,
    html[${PINCH_SETTLING_ATTRIBUTE}] & {
        transition:
            opacity ${transition.fast},
            visibility ${transition.fast};
        opacity: 0;
        visibility: hidden;
    }
`;
