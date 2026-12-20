import type { AriaRole, CSSProperties, ReactNode } from "react";

import { StyledText, type TextFontFamily } from "./Text.styles";

interface TextProps {
    bold?: boolean;
    children?: ReactNode;
    className?: string;
    color?: string;
    fontFamily?: TextFontFamily;
    fontSize?: string;
    id?: string;
    lineHeight?: CSSProperties["lineHeight"];
    margin?: string;
    role?: AriaRole;
    textAlign?: CSSProperties["textAlign"];
    toUpperCase?: boolean;
    whiteSpace?: CSSProperties["whiteSpace"];
}

const Text = ({
    bold,
    children,
    className,
    color,
    fontFamily = "poppins",
    fontSize = "1rem",
    id,
    lineHeight = 1.5,
    margin = "0",
    role,
    textAlign,
    toUpperCase = false,
    whiteSpace,
}: TextProps) => (
    <StyledText
        $bold={bold}
        className={className}
        $color={color}
        $fontFamily={fontFamily}
        $fontSize={fontSize}
        id={id}
        $lineHeight={lineHeight}
        $margin={margin}
        role={role}
        $textAlign={textAlign}
        $toUpperCase={toUpperCase}
        $whiteSpace={whiteSpace}
    >
        {children}
    </StyledText>
);

export default Text;
