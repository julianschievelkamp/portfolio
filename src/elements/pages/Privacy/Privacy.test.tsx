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
    it("renders one named region per section of both versions", () => {
        render(<Privacy />);

        expect(
            screen.getByRole("region", { name: "First Section" }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("region", { name: "Second Section" }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("region", { name: "Erster Abschnitt" }),
        ).toBeInTheDocument();
    });

    it("renders the english version before the german one", () => {
        render(<Privacy />);

        const regions = screen.getAllByRole("region");
        expect(regions[0]).toHaveAccessibleName("First Section");
        expect(regions.at(-1)).toHaveAccessibleName("Erster Abschnitt");
    });

    it("marks only the german version as german", () => {
        render(<Privacy />);

        expect(screen.getByText("First text").closest("[lang]")).toBeNull();
        expect(
            screen.getByText("Erster Text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });
});
