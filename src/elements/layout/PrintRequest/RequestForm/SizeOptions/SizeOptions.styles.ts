import { styled } from "styled-components";

import { colors, visuallyHidden } from "styles/variables";

export const StyledSizeOptions = styled.fieldset`
    margin: 0;
    padding: 0;
    border: none;
    min-width: 0;
`;

export const Legend = styled.legend`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
    font-size: 0.875rem;

    margin-bottom: 0.25rem;
    padding: 0;
`;

export const OptionGrid = styled.div`
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
    gap: 0.5rem;
`;

export const Option = styled.label<{ $isSelected: boolean }>`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
    font-size: 0.875rem;

    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 4.75rem;
    padding: 0.5rem 0.75rem;
    cursor: pointer;
    border: 1px solid
        ${({ $isSelected }) => ($isSelected ? "black" : colors.secondary)};
    box-shadow: ${({ $isSelected }) =>
        $isSelected ? "inset 0 0 0 1px black" : "none"};
    background-color: ${({ $isSelected }) =>
        $isSelected ? colors.background : "white"};

    &:has(input:focus-visible) {
        border-color: black;
        box-shadow: inset 0 0 0 1px black;
    }
`;

// All radios sit centered below the grid, so the browser's native
// validation bubble points to the middle beneath the cards
export const RadioInput = styled.input`
    ${visuallyHidden}

    top: 100%;
    left: 50%;
`;

export const OptionInfo = styled.span<{
    $fontSize?: string;
    $fontWeight?: string;
    $color?: string;
}>`
    font-size: ${({ $fontSize = "inherit" }) => $fontSize};
    font-weight: ${({ $fontWeight = "inherit" }) => $fontWeight};
    color: ${({ $color = "inherit" }) => $color};
`;
