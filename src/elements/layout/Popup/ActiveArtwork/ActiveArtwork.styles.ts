import { css, styled } from "styled-components";

import {
    PINCHING_ATTRIBUTE,
    PRINT_REQUEST_VISIBLE_ATTRIBUTE,
} from "styles/global";
import { colors, queries, transition } from "styles/variables";

const variables = css`
    // spacing
    --space-slider: 4rem;
    --space-additional: 11rem;
    @media ${queries.landscape} {
        --space-slider: 5rem;
        --space-additional: 9rem;
    }
    --space-total: calc(var(--space-slider) + var(--space-additional));

    // border
    --border-width: clamp(8px, 1.25vw, 10px);
    @media ${queries.landscape} {
        --border-width: clamp(8px, 1.25vh, 10px);
    }
    --border-total: calc(var(--border-width) * 2);
`;

export const StyledActiveArtwork = styled.div`
    ${variables}

    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 1rem 1rem var(--space-slider) 1rem;

    @media ${queries.mobileLandscape} {
        width: auto;
        padding: 1rem;
    }
`;

export const Figure = styled.figure<{ $isArtworkRevealed: boolean }>`
    position: relative;
    z-index: 99;
    margin: 0;

    opacity: ${({ $isArtworkRevealed }) => ($isArtworkRevealed ? 1 : 0)};
    visibility: ${({ $isArtworkRevealed }) =>
        $isArtworkRevealed ? "visible" : "hidden"};
    transition:
        opacity ${transition.default},
        visibility ${transition.default};

    // Pseudo-element, since Safari otherwise turns the address bars black during pinch zoom
    &::before {
        content: "";
        inset: 0;
        position: absolute;
        background-color: black;
    }

    // Use overlay to control opacity effect while request dialog is open
    &::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-color: transparent;
        transition: background-color ${transition.default};

        html:has([${PRINT_REQUEST_VISIBLE_ATTRIBUTE}="true"]) & {
            background-color: white;

            @media ${queries.md} {
                background-color: ${colors.secondary};
            }
        }
    }
`;

export const Artwork = styled.div`
    border: var(--border-width) solid transparent;
    position: relative;
    overflow: clip;
    margin: 0;

    /* Transformation from usePinchZoom, without a gesture the artwork glides back */
    transform-origin: 0 0;
    transform: var(--pinch-transform, none);
    transition: transform ${transition.default};
    /* During the gesture the artwork follows the fingers without delay */
    html[${PINCHING_ATTRIBUTE}] & {
        transition: none;
    }

    img,
    video,
    canvas {
        object-fit: cover;
        width: 100%;
        height: 100%;
        min-width: 10rem;
        min-height: 10rem;
        max-height: calc(100dvh - var(--border-total) - var(--space-total));

        @media ${queries.mobileLandscape} {
            max-height: calc(100dvh - var(--border-total) - 2rem);
            // additional 4rem for the controls, since they are beside the artwork on mobile landscape
            max-width: calc(
                100vw - var(--border-total) - var(--space-total) - 4rem
            );
        }
    }

    video,
    canvas {
        position: absolute;
        inset: 0;
    }
`;
