import type { AriaRole, CSSProperties, ReactNode, Ref } from "react";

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
    ref?: Ref<HTMLParagraphElement>;
    role?: AriaRole;
    tabIndex?: number;
    textAlign?: CSSProperties["textAlign"];
    toUpperCase?: boolean;
    underline?: boolean;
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
    ref,
    role,
    tabIndex,
    textAlign,
    toUpperCase = false,
    underline = false,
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
        ref={ref}
        role={role}
        tabIndex={tabIndex}
        $textAlign={textAlign}
        $toUpperCase={toUpperCase}
        $underline={underline}
        $whiteSpace={whiteSpace}
    >
        {children}
    </StyledText>
);

export default Text;
