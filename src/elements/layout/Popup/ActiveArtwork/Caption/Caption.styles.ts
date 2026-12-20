import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { colors, queries } from "styles/variables";

export const StyledCaption = styled.figcaption`
    position: absolute;
    right: 0;
    top: 100%;
    transform: translate(100%, -100%);
    z-index: -1;

    @media ${queries.portrait} {
        left: 0;
        // no transform in order to make fixed children work
        transform: none;
        display: flex;
        justify-content: center;
    }
`;

export const CaptionWrapper = styled.div`
    border-top: 1px solid ${colors.tertiary};
    padding: 0.5rem 0;
    margin-left: 1rem;

    @media ${queries.portrait} {
        border-top: none;
        padding: 0;
        margin-left: 0;
        margin-right: 3.5rem;

        position: fixed;
        left: 1rem;
        top: 1rem;
    }
`;

// Print link below the type, in portrait on the same line to save height
export const TypeLine = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;

    @media ${queries.portrait} {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 0;
    }
`;

export const Title = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
`;
