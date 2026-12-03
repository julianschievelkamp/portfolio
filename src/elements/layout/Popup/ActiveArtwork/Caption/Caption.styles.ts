import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { colors, queries, visuallyHidden } from "styles/variables";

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

export const InfoWrapper = styled.div`
    border-top: 1px solid ${colors.tertiary};
    padding-top: 0.5rem;
    margin-left: 1rem;

    @media ${queries.portrait} {
        border-top: none;
        padding-top: 0;
        margin-left: 0;
        margin-right: 5rem;

        position: fixed;
        left: 1rem;
        top: 1rem;
    }

    @media ${queries.mobileLandscape} {
        ${visuallyHidden}
    }
`;

export const Title = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
`;
