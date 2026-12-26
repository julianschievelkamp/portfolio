import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { pages } from "data/siteData";
import { printFacts } from "data/contentData";

import PrintDetails from "./PrintDetails";

const artwork = artworkData.find(({ print }) => print);
if (!artwork?.print) throw new Error("Missing fixture");
const { print } = artwork;

// jsdom ignores media queries, so the column stays hidden as on small screens
const hidden = true;

describe("PrintDetails", () => {
    it("is a named complementary region", () => {
        render(<PrintDetails artwork={artwork} print={print} />);

        // Hidden elements get no computed name, so the label is checked directly
        expect(screen.getByRole("complementary", { hidden })).toHaveAttribute(
            "aria-label",
            "Print details",
        );
    });

    it("shows the print preview lazily with its descriptive alt text", () => {
        render(<PrintDetails artwork={artwork} print={print} />);

        const image = screen.getByRole("img", { hidden, name: artwork.alt });
        expect(image).toHaveAttribute("src", print.preview);
        expect(image).toHaveAttribute("loading", "lazy");
    });

    it("captions the artwork with its title and year", () => {
        render(<PrintDetails artwork={artwork} print={print} />);

        // Hidden elements get no computed name, so the caption is checked directly
        expect(screen.getByRole("figure", { hidden })).toContainElement(
            screen
                .getByText(`${artwork.title}, ${artwork.year}`)
                .closest("figcaption"),
        );
    });

    it("links the prints page in a new tab", () => {
        render(<PrintDetails artwork={artwork} print={print} />);

        const link = screen.getByRole("link", { hidden });
        expect(link).toHaveAttribute("href", pages.prints.path);
        expect(link).toHaveAttribute("target", "_blank");
    });

    it("lists every print fact", () => {
        render(<PrintDetails artwork={artwork} print={print} />);

        expect(screen.getAllByRole("listitem", { hidden })).toHaveLength(
            printFacts.length,
        );
    });
});
