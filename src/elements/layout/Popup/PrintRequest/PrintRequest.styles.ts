import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { PRINT_REQUEST_VISIBLE_ATTRIBUTE } from "styles/global";
import { queries, transition } from "styles/variables";

const visible = `[${PRINT_REQUEST_VISIBLE_ATTRIBUTE}="true"]`;

// Covers the whole viewport and dims the popup, the backdrop itself stays hidden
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
    background-color: rgba(0, 0, 0, 0.5);

    &[open] {
        display: flex;
        align-items: flex-end;
        justify-content: center;
    }

    opacity: 0;
    transition: opacity ${transition.defaultExit};

    &${visible} {
        opacity: 1;
        transition: opacity ${transition.default};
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

// Bottom sheet on small screens, centered modal with two columns from md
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
        grid-template-columns: 18rem minmax(0, 1fr);
        max-width: 52rem;
        max-height: 100%;
        border-radius: 0;
        box-shadow: 0 1.5rem 4rem rgba(0, 0, 0, 0.25);
        transform: none;
    }
`;

export const CloseButton = styled(Button)`
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
`;
