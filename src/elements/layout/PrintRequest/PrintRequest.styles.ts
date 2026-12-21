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
    padding: 0;
    border: none;
    outline: none;
    color: inherit;
    background-color: transparent;

    &[open] {
        display: flex;
        align-items: flex-end;
        justify-content: center;
    }

    transition: opacity ${transition.default};
    opacity: 0;

    &${visible} {
        opacity: 1;
    }

    &::backdrop {
        display: none;
    }

    @media ${queries.md} {
        &[open] {
            align-items: center;
        }

        padding: 1rem;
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
        background-color: ${colors.backdrop.opaque};
    }
`;

export const Panel = styled.div`
    position: relative;
    width: 100%;
    max-height: calc(100dvh - 5rem);
    overflow-y: auto;
    overscroll-behavior: contain;
    background-color: white;
    border-radius: 1rem 1rem 0 0;

    @media ${queries.md} {
        display: grid;
        grid-template-columns: 18rem minmax(0, 1fr); // 288px
        max-width: 52rem; // 832px
        max-height: 100%;
        border-radius: 0;
        box-shadow: 0 1.5rem 4rem rgba(0, 0, 0, 0.25);
    }
`;

export const CloseButton = styled(Button)`
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;

    @media ${queries.md} {
        top: 1.25rem;
        right: 1.25rem;
    }
`;
