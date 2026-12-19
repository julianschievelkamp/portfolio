import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Privacy from "./Privacy";

vi.mock("data/contentData", () => ({
    contentData: {
        privacy: [
            { headline: "First Section", paragraphs: ["First text"] },
            { headline: "Second Section", paragraphs: ["Second text"] },
        ],
    },
}));

describe("Privacy", () => {
    it("renders one named region per section", () => {
        render(<Privacy />);

        expect(
            screen.getByRole("region", { name: "First Section" }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("region", { name: "Second Section" }),
        ).toBeInTheDocument();
        expect(screen.getByText("Second text")).toBeInTheDocument();
    });

    it("marks the text as german", () => {
        render(<Privacy />);

        expect(
            screen.getByText("First text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });
});
