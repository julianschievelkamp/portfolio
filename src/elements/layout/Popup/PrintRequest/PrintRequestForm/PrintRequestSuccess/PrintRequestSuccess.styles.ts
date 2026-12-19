import { styled } from "styled-components";

export const StyledPrintRequestSuccess = styled.p`
    font-family: "Poppins", sans-serif;
    font-size: 1rem;
    line-height: 1.5;
    margin: 0;

    // Focused by script only, so no focus ring is needed
    &:focus {
        outline: none;
    }
`;
