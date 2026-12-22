import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Icon from "./Icon";
import { icons } from "./icons";

describe("Icon", () => {
    it.each(Object.keys(icons) as (keyof typeof icons)[])(
        "renders the %s icon as svg",
        (name) => {
            const { container } = render(<Icon name={name} />);

            expect(container.querySelector("svg")).toBeInTheDocument();
        },
    );

    it("renders as span and hides the svg from assistive technology", () => {
        const { container } = render(<Icon name="close" />);

        expect(container.firstChild?.nodeName).toBe("SPAN");
        expect(container.querySelector("svg")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
    });
});
