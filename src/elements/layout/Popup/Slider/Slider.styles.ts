import { styled } from "styled-components";

import { PINCH_SETTLING_ATTRIBUTE, PINCHING_ATTRIBUTE } from "styles/global";
import { queries, transition } from "styles/variables";

export const SliderContainer = styled.div`
    position: absolute;
    bottom: 1rem;
    left: 0;
    width: 100%;
    height: 3rem;
    z-index: 9;
    overflow-x: clip;
    transition:
        opacity ${transition.default},
        visibility ${transition.default};
    opacity: 0;

    html:has([data-visible="true"]) & {
        opacity: 1;
    }

    html[${PINCHING_ATTRIBUTE}] &,
    html[${PINCH_SETTLING_ATTRIBUTE}] & {
        transition:
            opacity ${transition.fast},
            visibility ${transition.fast};
        opacity: 0;
        visibility: hidden;
    }

    @media ${queries.mobileLandscape} {
        top: 0;
        left: 1rem;
        bottom: unset;
        width: 3rem;
        height: 100%;
    }
`;

export const InnerSliderContainer = styled.ul<{
    $activeIndex: number;
}>`
    position: absolute;
    bottom: 0;
    left: calc(50% - 1.5rem);
    transform: ${({ $activeIndex }) =>
        `translateX(calc(-3.25rem * ${$activeIndex}))`};
    display: flex;
    margin: 0;
    padding: 0;
    list-style: none;
    transition: transform ${transition.default};

    @media ${queries.mobileLandscape} {
        flex-direction: column;
        bottom: unset;
        top: calc(50% - 1.5rem);
        left: 0;
        transform: ${({ $activeIndex }) =>
            `translateY(calc(-3.25rem * ${$activeIndex}))`};
    }
`;
