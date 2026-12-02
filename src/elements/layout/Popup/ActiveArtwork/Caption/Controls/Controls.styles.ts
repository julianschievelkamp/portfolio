import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";
import { colors, queries } from "styles/variables";

export const StyledControls = styled.div`
    position: relative;
    display: flex;
    padding-left: 0.5rem;

    @media ${queries.portrait} {
        padding-left: 0;
        margin-top: 0.5rem;
    }
`;

export const ModeButton = styled(Button)`
    display: inline-flex;
    align-items: center;
    padding: 0.5rem;

    &:not(:first-child)::before {
        content: "";
        width: 1px;
        height: 1rem;
        background-color: ${colors.secondary};
        transform: rotate(15deg);
        position: absolute;
        left: 0;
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
    padding: 0.5rem;

    position: absolute;
    left: calc(100% - 0.5rem);
    height: 100%;
`;
