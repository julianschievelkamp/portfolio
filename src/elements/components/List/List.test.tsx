import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import List from "./List";

describe("List", () => {
    it("renders one list item per entry", () => {
        render(<List items={["One", "Two", "Three"]} />);

        expect(screen.getByRole("list")).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(3);
        expect(screen.getByText("Two")).toBeInTheDocument();
    });

    it("renders an unordered list by default", () => {
        render(<List items={["One"]} />);

        expect(screen.getByRole("list").tagName).toBe("UL");
    });

    it("renders an ordered list if requested", () => {
        render(<List items={["One"]} ordered />);

        expect(screen.getByRole("list").tagName).toBe("OL");
    });

    it("shows list markers by default", () => {
        render(<List items={["One"]} />);

        expect(screen.getByRole("list")).not.toHaveStyle({
            listStyleType: "none",
        });
    });

    it("hides list markers if requested", () => {
        render(<List items={["One"]} listStyleNone />);

        expect(screen.getByRole("list")).toHaveStyle({
            listStyleType: "none",
            paddingLeft: "0",
        });
    });

    it("passes font size and line height to its items", () => {
        render(<List fontSize="2rem" items={["One"]} lineHeight={2} />);

        expect(screen.getByText("One")).toHaveStyle({
            fontSize: "32px",
            lineHeight: "2",
        });
    });

    it("renders no items for an empty list", () => {
        render(<List items={[]} />);

        expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });

    it("renders React nodes as items", () => {
        render(<List items={[<strong key="a">Bold entry</strong>]} />);

        expect(screen.getByText("Bold entry").tagName).toBe("STRONG");
    });
});
