import { css, styled } from "styled-components";

import { colors, queries, visuallyHidden } from "styles/variables";
import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";

const inputStyles = css`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
    // 1rem keeps iOS from zooming into the field
    font-size: 1rem;

    padding: 0 0.75rem;
    width: 100%;
    border: 1px solid ${colors.secondary};
    border-radius: 0;
    background-color: white;
    color: black;

    &::placeholder {
        color: ${colors.secondary};
    }

    &:focus-visible {
        border-color: black;
        box-shadow: inset 0 0 0 1px black;
    }
`;

export const StyledRequestForm = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
    padding: 0.5rem;

    @media ${queries.md} {
        padding: 2rem;
    }
`;

export const Fields = styled.div`
    display: grid;
    gap: 1rem;

    @media ${queries.md} {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
`;

export const Field = styled.label`
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
`;

export const FieldLabel = styled.span`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
    font-size: 0.875rem;

    span {
        color: ${colors.secondary};
    }
`;

export const Input = styled.input`
    ${inputStyles}

    height: 2.75rem;
`;

export const TextArea = styled.textarea`
    ${inputStyles}

    min-height: 5rem;
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
    resize: vertical;
`;

export const SubmitButton = styled(Button)`
    padding: 0.75rem 1rem;
    background-color: black;

    &[aria-disabled="true"] {
        cursor: progress;
    }
`;

// Not display: none, so that bots still find and fill the field
export const Honeypot = styled.div`
    ${visuallyHidden}
`;

export const MobileOnly = styled(Text)`
    @media ${queries.md} {
        display: none;
    }
`;
