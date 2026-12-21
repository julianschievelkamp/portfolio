import type { CSSProperties } from "react";
import { css, styled } from "styled-components";

import { transition } from "styles/variables";

export type TextFontFamily = "poppins" | "playfair";

const fontFamilyStyles = {
    poppins: css`
        font-family: "Poppins", sans-serif;
    `,
    playfair: css`
        font-family: "PlayfairDisplay", sans-serif;
        font-weight: 900;
        text-transform: uppercase;
    `,
};

export const StyledText = styled.p<{
    $bold?: boolean;
    $color?: string;
    $fontFamily: TextFontFamily;
    $fontSize?: string;
    $lineHeight?: CSSProperties["lineHeight"];
    $margin?: string;
    $textAlign?: CSSProperties["textAlign"];
    $toUpperCase?: boolean;
    $underline?: boolean;
    $whiteSpace?: CSSProperties["whiteSpace"];
}>`
    text-align: ${({ $textAlign }) => $textAlign};
    font-weight: ${({ $bold }) => ($bold ? "bold" : "normal")};
    font-size: ${({ $fontSize }) => $fontSize};
    margin: ${({ $margin }) => $margin};
    color: ${({ $color }) => $color ?? "black"};
    text-transform: ${({ $toUpperCase }) =>
        $toUpperCase ? "uppercase" : "none"};
    white-space: ${({ $whiteSpace }) => $whiteSpace};
    line-height: ${({ $lineHeight }) => $lineHeight};
    transition: color ${transition.default};

    ${({ $underline }) =>
        $underline &&
        css`
            text-decoration: underline;
        `}

    ${({ $fontFamily }) => fontFamilyStyles[$fontFamily]}
`;
