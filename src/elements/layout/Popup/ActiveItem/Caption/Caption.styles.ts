import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { queries } from "styles/variables";

export const StyledCaption = styled.figcaption`
    position: absolute;
    right: 0;
    top: 100%;
    transform: translate(100%, -100%);
    z-index: -1;

    @media ${queries.portrait} {
        left: 0;
        right: 0;
        // no transform in order to make fixed children work
        transform: none;
        display: flex;
        justify-content: center;
    }
`;

export const CaptionWrapper = styled.div`
    padding-left: 1rem;

    @media ${queries.portrait} {
        position: fixed;
        top: 1rem;
        left: 1rem;
        padding-left: 0;
    }
`;

export const Title = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
`;
