import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors, queries } from "styles/variables";

export const StyledControls = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 2rem;

    @media ${queries.landscapeLgMax} {
        justify-content: flex-start;
    }
`;

export const ControlButton = styled(Button)`
    display: inline-flex;
    align-items: center;

    &:not(:first-child)::before {
        content: "/";
        color: ${colors.secondary};
        position: absolute;
        left: -1rem;
    }
`;
