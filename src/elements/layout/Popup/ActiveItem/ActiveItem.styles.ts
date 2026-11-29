import { css, styled } from "styled-components";

import { PINCHING_ATTRIBUTE } from "styles/global";
import { queries, transition } from "styles/variables";

const variables = css`
    /* Close and slider get additional spacing */
    --space-close: calc(4rem + 1rem);
    --space-slider: calc(5rem + 1rem);
    --space-caption: 3rem;
    --space-total: calc(
        var(--space-close) + var(--space-slider) + var(--space-caption)
    );

    --border-width: clamp(8px, 1.25vw, 10px);

    @media ${queries.landscape} {
        --border-width: clamp(8px, 1.25vh, 10px);
    }

    --border-total: calc(var(--border-width) * 2);
`;

export const StyledActiveItem = styled.div`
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

    @media ${queries.md} {
        @media ${queries.portrait} {
            padding: 1rem 8rem var(--space-slider) 8rem;
        }
    }
`;

export const ItemFigure = styled.figure<{ $isItemRevealed: boolean }>`
    position: relative;
    z-index: 99;
    margin: 0;

    opacity: ${({ $isItemRevealed }) => ($isItemRevealed ? 1 : 0)};
    visibility: ${({ $isItemRevealed }) =>
        $isItemRevealed ? "visible" : "hidden"};
    transition:
        opacity ${transition.default},
        visibility ${transition.default};

    /* Pseudo-element, since Safari otherwise turns the address bars black during pinch zoom */
    &::before {
        content: "";
        inset: 0;
        position: absolute;
        background-color: black;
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
            max-width: calc(100vw - var(--border-total) - var(--space-total));
        }
    }

    video,
    canvas {
        position: absolute;
        inset: 0;
    }
`;

export const ArtworkLabel = styled.div`
    position: absolute;
    right: 0;
    top: calc(100% + 0.5rem);
    transform: translate(100%, -100%);
    z-index: -1;

    @media ${queries.portrait} {
        top: calc(100% + 1rem);
        left: 50%;
        right: unset;
        transform: translateX(-50%);
    }
`;
