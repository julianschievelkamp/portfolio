import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { queries } from "styles/variables";

export const FigCaption = styled.figcaption`
    padding-left: 0.5rem;
    margin-bottom: 0.5rem;

    @media ${queries.portrait} {
        position: fixed;
        top: 1rem;
        left: 1rem;
        padding-left: 0;
        margin-bottom: 0;
    }
`;

export const Title = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
`;
