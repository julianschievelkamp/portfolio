import type { ReactNode } from "react";

import { H1, H2, type HeadlineVariant } from "./Headline.styles";

const headlines = {
    h1: H1,
    h2: H2,
};

interface HeadlineProps {
    children?: ReactNode;
    id?: string;
    type?: "h1" | "h2";
    variant?: HeadlineVariant;
    margin?: string;
    visuallyHidden?: boolean;
}

const Headline = ({
    children,
    id,
    type = "h1",
    variant = "default",
    margin,
    visuallyHidden,
}: HeadlineProps) => {
    const HeadlineComponent = headlines[type];

    return (
        <HeadlineComponent
            id={id}
            $variant={variant}
            $margin={margin}
            $visuallyHidden={visuallyHidden}
        >
            {children}
        </HeadlineComponent>
    );
};

export default Headline;
