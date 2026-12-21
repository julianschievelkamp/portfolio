import { styled } from "styled-components";

import Button from "elements/components/Button/Button";
import { colors, queries, transition } from "styles/variables";
import {
    PINCHING_ATTRIBUTE,
    PRINT_REQUEST_VISIBLE_ATTRIBUTE,
} from "styles/global";

export const SliderListItem = styled.li`
    margin: 0 0.25rem 0 0;
    width: 3rem;
    height: 3rem;

    @media ${queries.mobileLandscape} {
        margin: 0 0 0.25rem 0;
    }
`;

export const SliderButton = styled(Button)<{ $isActive: boolean }>`
    width: 100%;
    height: 100%;
    overflow: clip;

    // Mark inactive thumbnails with a semi-transparent overlay
    &::before {
        content: "";
        position: absolute;
        inset: 0;
        background-color: ${({ $isActive }) =>
            $isActive ? "transparent" : colors.opacity25};
    }

    // Use overlay to control opacity effect on pinch zoom etc.
    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background-color: transparent;
        transition: background-color ${transition.default};

        html[${PINCHING_ATTRIBUTE}] & {
            background-color: black;
        }

        html:has([${PRINT_REQUEST_VISIBLE_ATTRIBUTE}="true"]) & {
            background-color: white;

            @media ${queries.md} {
                background-color: ${colors.secondary};
            }
        }
    }

    // Highlight a hovered thumbnail (full opacity)
    @media ${queries.hover} {
        &:hover::before {
            background-color: transparent;
        }
    }
`;
