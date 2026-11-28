import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { PINCH_SETTLING_ATTRIBUTE, PINCHING_ATTRIBUTE } from "styles/global";
import { colors, transition } from "styles/variables";

export const ParallaxCanvas = styled.canvas<{ $isVisible: boolean }>`
    pointer-events: none;
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
`;

/* Needs a relative positioned parent */
export const EnableButton = styled(Button)`
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    padding: 0.5rem 1rem;
    border-radius: 100px;
    backdrop-filter: blur(8px);
    background-color: ${colors.button};
    transition:
        opacity ${transition.default},
        visibility ${transition.default};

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
