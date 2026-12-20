import { css, styled } from "styled-components";

import { colors, transition, visuallyHidden } from "styles/variables";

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
        $isSelected ? "inset 0 0 0 1px black" : "none"};
    background-color: ${({ $isSelected }) =>
        $isSelected ? colors.placeholder : "white"};
    transition: background-color ${transition.fast};

    &:has(input:focus-visible) {
        outline: 2px solid black;
        outline-offset: 2px;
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
