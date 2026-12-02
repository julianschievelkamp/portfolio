import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";
import { colors, queries } from "styles/variables";

export const StyledControls = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    margin: 0.5rem;
    width: fit-content;

    @media ${queries.portrait} {
        flex-direction: row;
    }
`;

export const ModeButton = styled(Button)`
    display: inline-flex;
    align-items: center;
    padding: 0 0.5rem;
    height: 2rem;

    @media ${queries.portrait} {
        height: 2.5rem;

        &:not(:first-child)::before {
            content: "";
            width: 1px;
            height: 1.25rem;
            background-color: ${colors.tertiary};
            transform: rotate(15deg);
            position: absolute;
            left: 0;
        }
    }
`;

// Reserves the width of the bold label so the button doesn't shift when it becomes active
export const ModeLabel = styled(Text)<{ $label: string }>`
    display: inline-flex;
    flex-direction: column;

    &::after {
        content: "${({ $label }) => $label}";
        font-weight: bold;
        height: 0;
        overflow: hidden;
        visibility: hidden;
        user-select: none;
        pointer-events: none;
    }
`;

export const MuteButton = styled(Button)`
    display: inline-flex;
    align-items: center;
    padding: 0 0.5rem;

    position: absolute;
    left: calc(100% - 0.5rem);
    bottom: 0;
    height: 2rem;

    @media ${queries.portrait} {
        height: 2.5rem;
    }
`;
