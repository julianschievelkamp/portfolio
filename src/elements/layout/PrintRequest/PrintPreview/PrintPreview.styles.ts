import { styled } from "styled-components";
import { colors, queries } from "styles/variables";

export const StyledPrintPreview = styled.div`
    display: flex;
    flex-direction: column;
    gap: 2rem;
`;

export const Figure = styled.figure`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0;

    --fader-color: white;
    @media ${queries.md} {
        --fader-color: ${colors.background};
    }
`;

export const Year = styled.span`
    font-weight: normal;
`;
