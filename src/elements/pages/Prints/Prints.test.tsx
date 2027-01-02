import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Prints from "./Prints";

vi.mock("data/contentData", () => ({
    contentData: {
        prints: {
            en: [
                { headline: "First Section", paragraphs: ["First text"] },
                { headline: "Second Section", paragraphs: ["Second text"] },
            ],
            de: [{ headline: "Erster Abschnitt", paragraphs: ["Erster Text"] }],
        },
    },
}));

describe("Prints", () => {
    it("renders the english version before the german one", () => {
        render(<Prints />);

        const regions = screen.getAllByRole("region");
        expect(regions[0]).toHaveAccessibleName("First Section");
        expect(regions[regions.length - 1]).toHaveAccessibleName(
            "Erster Abschnitt",
        );
    });

    it("marks only the german version as german", () => {
        render(<Prints />);

        expect(screen.getByText("First text").closest("[lang]")).toBeNull();
        expect(
            screen.getByText("Erster Text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });
});
