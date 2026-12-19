import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Prints from "./Prints";

vi.mock("data/contentData", () => ({
    contentData: {
        prints: [
            { headline: "First Section", paragraphs: ["Paragraph"] },
            { headline: "Second Section", items: ["Item"], ordered: true },
        ],
    },
}));

describe("Prints", () => {
    it("renders one named region with an h2 per section", () => {
        render(<Prints />);

        expect(
            screen.getByRole("region", { name: "First Section" }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("region", { name: "Second Section" }),
        ).toBeInTheDocument();
        expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    });

    it("passes the section content on", () => {
        render(<Prints />);

        expect(screen.getByText("Paragraph")).toBeInTheDocument();
        expect(screen.getByText("Item")).toBeInTheDocument();
    });
});
