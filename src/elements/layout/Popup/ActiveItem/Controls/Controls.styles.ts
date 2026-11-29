import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors } from "styles/variables";

export const StyledControls = styled.div`
    display: flex;
`;

export const ControlButton = styled(Button)`
    display: inline-flex;
    align-items: center;
    padding: 0.5rem;

    &:not(:first-child)::before {
        content: "/";
        color: ${colors.secondary};
        position: absolute;
        left: -1px;
        font-size: 1rem;
    }
`;
