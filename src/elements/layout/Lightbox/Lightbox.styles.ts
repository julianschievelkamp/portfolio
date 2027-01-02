import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import {
    PINCHING_ATTRIBUTE,
    LIGHTBOX_VISIBLE_ATTRIBUTE,
    ZOOMED_ATTRIBUTE,
} from "styles/global";
import { transition } from "styles/variables";

interface DirectLinkProps {
    $isDirectLink: boolean;
}

export const StyledLightbox = styled.dialog<DirectLinkProps>`
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    width: 100%;
    min-width: 16rem;
    background-color: transparent;
    padding: 0;
    margin: 0;
    overflow: clip;
    border: none;
    outline: none;
    max-width: none;
    max-height: none;
    color: inherit;
    user-select: none;

    /* Prevents Safari from expanding the address bar on swipes;
       a zoomed page must remain pannable */
    html:not([${ZOOMED_ATTRIBUTE}]) & {
        touch-action: pinch-zoom;
    }

    opacity: ${({ $isDirectLink }) => ($isDirectLink ? 1 : 0)};
    transition: opacity ${transition.defaultExit};

    &[${LIGHTBOX_VISIBLE_ATTRIBUTE}="true"] {
        opacity: 1;
        transition: opacity ${transition.default};
    }

    &::backdrop {
        display: none;
    }
`;

// Separate background, since Safari otherwise colors the address bars
export const Background = styled.div<DirectLinkProps>`
    position: absolute;
    inset: 0;
    z-index: 99;
    pointer-events: none;
    background-color: white;

    opacity: ${({ $isDirectLink }) => ($isDirectLink ? 1 : 0)};
    transition:
        opacity ${transition.defaultExit},
        background-color ${transition.defaultExit};

    html:has([${LIGHTBOX_VISIBLE_ATTRIBUTE}="true"]) & {
        opacity: 1;
        transition:
            opacity ${transition.default},
            background-color ${transition.default};
    }

    /* Without JavaScript the lightbox never opens, so the portfolio stays visible */
    @media (scripting: none) {
        opacity: 0;
    }

    html[${PINCHING_ATTRIBUTE}] & {
        background-color: black;
    }
`;

export const CloseArea = styled.div`
    position: absolute;
    inset: 0;
    z-index: 1;

    html[${PINCHING_ATTRIBUTE}] & {
        pointer-events: none;
    }
`;

export const CloseButton = styled(Button)`
    position: absolute;
    top: 0.25rem;
    right: 0.25rem;
    z-index: 1;

    html[${PINCHING_ATTRIBUTE}] & {
        pointer-events: none;
    }
`;
