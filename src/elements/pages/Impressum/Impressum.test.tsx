import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Impressum from "./Impressum";

vi.mock("data/contentData", () => ({
    contentData: {
        impressum: [
            { headline: "First Section", paragraphs: ["First text"] },
            { headline: "Second Section", paragraphs: ["Second text"] },
        ],
    },
}));

describe("Impressum", () => {
    it("marks the text as german", () => {
        render(<Impressum />);

        expect(
            screen.getByText("First text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });
});
