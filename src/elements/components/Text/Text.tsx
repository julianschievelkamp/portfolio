import type { CSSProperties, ReactNode } from "react";

import { StyledText } from "./Text.styles";

interface TextProps {
    bold?: boolean;
    children?: ReactNode;
    className?: string;
    color?: string;
    fontSize?: string;
    id?: string;
    lineHeight?: CSSProperties["lineHeight"];
    margin?: string;
    textAlign?: CSSProperties["textAlign"];
    toUpperCase?: boolean;
    whiteSpace?: CSSProperties["whiteSpace"];
}

const Text = ({
    bold,
    children,
    className,
    color,
    fontSize = "1rem",
    id,
    lineHeight = 1.5,
    margin = "0",
    textAlign,
    toUpperCase = false,
    whiteSpace,
}: TextProps) => (
    <StyledText
        $bold={bold}
        className={className}
        $color={color}
        $fontSize={fontSize}
        id={id}
        $lineHeight={lineHeight}
        $margin={margin}
        $textAlign={textAlign}
        $toUpperCase={toUpperCase}
        $whiteSpace={whiteSpace}
    >
        {children}
    </StyledText>
);

export default Text;
