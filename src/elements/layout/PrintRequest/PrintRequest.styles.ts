import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { PRINT_REQUEST_VISIBLE_ATTRIBUTE } from "styles/global";
import { colors, queries, transition } from "styles/variables";

const visible = `[${PRINT_REQUEST_VISIBLE_ATTRIBUTE}="true"]`;

export const StyledPrintRequest = styled.dialog`
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 1rem;
    border: none;
    outline: none;
    color: inherit;
    background-color: transparent;

    &[open] {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    }

    // Spacer below the panel that lifts it slightly, shrinks first when height runs short
    @media ${queries.md} {
        &::after {
            content: "";
            flex: 0 1 4rem;
            min-height: 0;

            @media ${queries.portrait} {
                flex-basis: 3rem;
            }
        }
    }

    transition: opacity ${transition.default};
    opacity: 0;

    &${visible} {
        opacity: 1;
    }

    &::backdrop {
        display: none;
    }
`;

// Separate backdrop, since Safari otherwise colors the address bars
export const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: 99;
    pointer-events: none;
    background-color: transparent;
    transition: background-color ${transition.default};

    html:has([${PRINT_REQUEST_VISIBLE_ATTRIBUTE}="true"]) & {
        background-color: white;

        @media ${queries.md} {
            background-color: ${colors.backdrop};
        }
    }
`;

export const Panel = styled.div`
    position: relative;
    overflow-y: auto;
    overflow-x: clip;
    overscroll-behavior: contain;
    background-color: white;
    width: 100%;
    min-width: 16rem;
    height: 100%;
    max-height: 100%;

    @media ${queries.md} {
        display: grid;
        grid-template-columns: 18rem minmax(0, 1fr); // 288px
        max-width: 52rem; // 832px
        height: auto;
        flex-shrink: 0;
        box-shadow: 0 1rem 2rem rgba(0, 0, 0, 0.25);
    }
`;

export const CloseButton = styled(Button)`
    position: absolute;
    top: -0.25rem;
    right: -0.25rem;

    @media ${queries.md} {
        top: 0.25rem;
        right: 0.25rem;
    }
`;
