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
});
