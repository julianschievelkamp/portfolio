import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Text from "./Text";

describe("Text", () => {
    it("renders its children as a paragraph", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello").tagName).toBe("P");
    });

    it("passes the role through", () => {
        render(<Text role="status">Saved</Text>);

        expect(screen.getByRole("status")).toHaveTextContent("Saved");
    });

    it("forwards the ref to the paragraph element", () => {
        const ref = createRef<HTMLParagraphElement>();
        render(<Text ref={ref}>Hello</Text>);

        expect(ref.current).toBe(screen.getByText("Hello"));
    });

    it("passes the tab index through", () => {
        render(<Text tabIndex={-1}>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveAttribute("tabindex", "-1");
    });

    it("uses a line height of 1.5 by default", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({ lineHeight: "1.5" });
    });

    it("applies a custom line height", () => {
        render(<Text lineHeight={2}>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({ lineHeight: "2" });
    });

    it("does not underline the text by default", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello")).not.toHaveStyle({
            textDecoration: "underline",
        });
    });

    it("underlines the text when underline is set", () => {
        render(<Text underline>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({
            textDecoration: "underline",
        });
    });

    it("uses the Poppins font family by default", () => {
        render(<Text>Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({
            fontFamily: '"Poppins", sans-serif',
        });
    });

    it("applies the Playfair font family with a heavy font weight", () => {
        render(<Text fontFamily="playfair">Hello</Text>);

        expect(screen.getByText("Hello")).toHaveStyle({
            fontFamily: '"PlayfairDisplay", sans-serif',
            fontWeight: "900",
        });
    });
});
