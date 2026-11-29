import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors, queries } from "styles/variables";

export const StyledControls = styled.div`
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
        left: -1px;
        font-size: 1rem;
    }
`;
