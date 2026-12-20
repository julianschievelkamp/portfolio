import { css, styled } from "styled-components";

import { colors, visuallyHidden } from "styles/variables";

const text = css`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
`;

export const StyledSizeOptions = styled.fieldset`
    margin: 0;
    padding: 0;
    border: none;
    min-width: 0;
`;

export const Legend = styled.legend`
    ${text}

    padding: 0;
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
`;

export const OptionGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
    gap: 0.5rem;
`;

// The selected border is drawn inside, so the card does not change its size
export const Option = styled.label<{ $isSelected: boolean }>`
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 4.75rem;
    padding: 0.5rem 0.75rem;
    cursor: pointer;
    border: 1px solid
        ${({ $isSelected }) => ($isSelected ? "black" : colors.secondary)};
    box-shadow: ${({ $isSelected }) =>
        $isSelected ? "0 0 0 1px black" : "none"};
    background-color: ${({ $isSelected }) =>
        $isSelected ? colors.placeholder : "white"};

    &:has(input:focus-visible) {
        border-color: black;
        box-shadow: 0 0 0 1px black;
    }
`;

export const RadioInput = styled.input`
    ${visuallyHidden}
`;

export const OptionSize = styled.span`
    ${text}

    font-size: 0.875rem;
    font-weight: bold;
`;

export const OptionPrice = styled.span`
    ${text}

    font-size: 0.875rem;
`;

export const OptionEdition = styled.span`
    ${text}

    font-size: 0.75rem;
    color: ${colors.secondary};
`;
