import { css, styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { colors, queries, transition, visuallyHidden } from "styles/variables";

const text = css`
    font-family: "Poppins", sans-serif;
    line-height: 1.5;
`;

const control = css`
    ${text}
    width: 100%;
    border: 1px solid ${colors.secondary};
    border-radius: 0;
    background-color: white;
    color: black;
    // 1rem keeps iOS from zooming into the field
    font-size: 1rem;
    padding: 0 0.75rem;

    &::placeholder {
        color: ${colors.secondary};
    }

    &:focus-visible {
        border-color: black;
        box-shadow: 0 0 0 1px black;
    }
`;

export const StyledPrintRequestForm = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: 1.5rem 1.5rem 2rem;
    min-width: 0;

    @media ${queries.md} {
        padding: 2.25rem 2.5rem;
    }
`;

// Leaves room for the close button in the corner
export const Heading = styled.h2`
    font-family: "PlayfairDisplay", sans-serif;
    font-weight: 900;
    font-size: 1.5rem;
    line-height: 1.25;
    margin: 0;
    padding-right: 3rem;

    @media ${queries.md} {
        font-size: 1.75rem;
    }
`;

// Content that the details column shows from md on (artwork name, link to the prints page)
export const MobileOnly = styled(Text)`
    @media ${queries.md} {
        display: none;
    }
`;

export const Fields = styled.div`
    display: grid;
    gap: 1.25rem;

    @media ${queries.md} {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
    }
`;

export const Field = styled.label`
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
`;

export const FieldLabel = styled.span`
    ${text}
    font-size: 0.875rem;
`;

export const Optional = styled.span`
    color: ${colors.secondary};
`;

export const Input = styled.input`
    ${control}
    height: 2.75rem;
`;

export const TextArea = styled.textarea`
    ${control}
    min-height: 5rem;
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
    resize: vertical;
`;

export const SubmitButton = styled.button`
    ${text}
    height: 3rem;
    border: none;
    background-color: black;
    color: white;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    transition: color ${transition.default};

    &[aria-disabled="true"] {
        cursor: progress;
    }

    @media ${queries.hover} {
        &:hover {
            color: ${colors.highlight};
            transition: color ${transition.fast};
        }
    }

    &:focus-visible {
        color: ${colors.highlight};
        outline: 2px solid black;
        outline-offset: 2px;
    }
`;

// Not display: none, so that bots still find and fill the field
export const Honeypot = styled.div`
    ${visuallyHidden}
`;

export const ErrorMessage = styled.p`
    ${text}
    font-size: 0.875rem;
    margin: 0;
`;
