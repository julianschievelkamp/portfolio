import { styled } from "styled-components";

import Image from "elements/components/Image/Image";
import Text from "elements/components/Text/Text";
import { colors, queries } from "styles/variables";

export const StyledPrintDetails = styled.aside`
    display: none;

    @media ${queries.md} {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 2rem;
        background-color: ${colors.background};
    }
`;

export const Thumbnail = styled(Image)`
    border: 6px solid black;
    background-color: black;
`;

export const DetailsTitle = styled(Text)`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
`;
