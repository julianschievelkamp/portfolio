import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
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

export const ControlButton = styled(Button)`
    display: inline-flex;
    align-items: center;
    padding: 0.5rem;

    &:not(:first-child)::before {
        content: "/";
        color: ${colors.secondary};
        position: absolute;
        left: -2px;
        font-size: 1rem;
    }
`;

export const MuteButton = styled(Button)`
    position: absolute;
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    padding: 0.5rem;
`;
