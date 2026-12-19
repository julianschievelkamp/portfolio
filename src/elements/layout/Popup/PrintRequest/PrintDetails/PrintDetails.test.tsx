import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { printFacts } from "data/printData";

import PrintDetails from "./PrintDetails";

const [artwork] = artworkData;

// jsdom ignores media queries, so the column stays hidden as on small screens
const hidden = true;

describe("PrintDetails", () => {
    it("is a named complementary region", () => {
        render(<PrintDetails artwork={artwork} />);

        // Hidden elements get no computed name, so the label is checked directly
        expect(screen.getByRole("complementary", { hidden })).toHaveAttribute(
            "aria-label",
            "Print details",
        );
    });

    it("shows the artwork lazily with its descriptive alt text", () => {
        render(<PrintDetails artwork={artwork} />);

        expect(
            screen.getByRole("img", { hidden, name: artwork.alt }),
        ).toHaveAttribute("loading", "lazy");
    });

    it("names title, year and type", () => {
        render(<PrintDetails artwork={artwork} />);

        expect(
            screen.getByText(`${artwork.title}, ${artwork.year}`),
        ).toBeInTheDocument();
        expect(screen.getByText(artwork.type)).toBeInTheDocument();
    });

    it("lists every print fact", () => {
        render(<PrintDetails artwork={artwork} />);

        expect(screen.getAllByRole("listitem", { hidden })).toHaveLength(
            printFacts.length,
        );
    });
});
