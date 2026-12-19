import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Text from "./Text";

describe("Text", () => {
    it("renders its children as a paragraph", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello").tagName).toBe("P");
    });

    it("uses a line height of 1.5 by default", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({ lineHeight: "1.5" });
    });

    it("applies a custom line height", () => {
        render(<Text lineHeight={2}>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({ lineHeight: "2" });
    });
});
