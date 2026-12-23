import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Privacy from "./Privacy";

vi.mock("data/contentData", () => ({
    contentData: {
        privacy: {
            en: [
                { headline: "First Section", paragraphs: ["First text"] },
                { headline: "Second Section", paragraphs: ["Second text"] },
            ],
            de: [{ headline: "Erster Abschnitt", paragraphs: ["Erster Text"] }],
        },
    },
}));

describe("Privacy", () => {
    it("renders the english version before the german one", () => {
        render(<Privacy />);

        const regions = screen.getAllByRole("region");
        expect(regions[0]).toHaveAccessibleName("First Section");
        expect(regions[regions.length - 1]).toHaveAccessibleName(
            "Erster Abschnitt",
        );
    });

    it("marks only the german version as german", () => {
        render(<Privacy />);

        expect(screen.getByText("First text").closest("[lang]")).toBeNull();
        expect(
            screen.getByText("Erster Text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });
});
