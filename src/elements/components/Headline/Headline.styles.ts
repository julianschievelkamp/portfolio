import { css, styled } from "styled-components";

import { queries, visuallyHidden } from "styles/variables";

export type HeadlineVariant = "default" | "divider" | "poppins";

interface HeadlineStyleProps {
    $variant: HeadlineVariant;
    $margin?: string;
    $visuallyHidden?: boolean;
}

const defaultStyles = css`
    font-family: "PlayfairDisplay", sans-serif;
    text-transform: uppercase;
    font-weight: 900;
    font-size: 1rem;
    line-height: 1.5;
    color: black;
    margin: 0;
`;

// Uppercase headline framed by horizontal lines on both sides
const dividerStyles = css`
    ${defaultStyles}

    margin: 4rem auto;
    text-align: center;
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 1.25rem;

    @media ${queries.md} {
        font-size: 1.5rem;
    }

    &::before,
    &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: black;
    }
`;

// Looks like bold body text
const poppinsStyles = css`
    font-family: "Poppins", sans-serif;
    font-weight: bold;
    font-size: 1rem;
    line-height: 1.5;
    color: black;
    margin: 0;
`;

const variantStyles = {
    default: defaultStyles,
    divider: dividerStyles,
    poppins: poppinsStyles,
};

const headlineStyles = css<HeadlineStyleProps>`
    ${({ $variant }) => variantStyles[$variant]}

    margin: ${({ $margin }) => $margin};

    ${({ $visuallyHidden }) => $visuallyHidden && visuallyHidden}
`;

export const H1 = styled.h1<HeadlineStyleProps>`
    ${headlineStyles}
`;

export const H2 = styled.h2<HeadlineStyleProps>`
    ${headlineStyles}
`;
