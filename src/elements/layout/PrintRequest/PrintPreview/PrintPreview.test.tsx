import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { artworkData, artworkTypes } from "data/artworkData/artworkFixtures";

import PrintPreview from "./PrintPreview";

const artwork = artworkData.find(({ print }) => print);
if (!artwork?.print) throw new Error("Missing fixture");
const { print } = artwork;

describe("PrintPreview", () => {
    it("shows the preview image lazily with its descriptive alt text", () => {
        render(<PrintPreview artwork={artwork} print={print} />);

        const image = screen.getByRole("img", { name: artwork.alt });
        expect(image).toHaveAttribute("src", print.preview);
        expect(image).toHaveAttribute("loading", "lazy");
    });

    it("captions the image with the shown print size and framing", () => {
        render(<PrintPreview artwork={artwork} print={print} />);

        const figure = screen.getByRole("figure");
        expect(figure).toContainElement(screen.getByRole("img"));
        expect(figure).toContainElement(
            screen.getByText("medium size, framed").closest("figcaption"),
        );
    });

    it("names title, year and type of the artwork", () => {
        render(<PrintPreview artwork={artwork} print={print} />);

        expect(screen.getByText(artwork.title)).toHaveTextContent(
            `${artwork.title} ${artwork.year}`,
        );
        expect(
            screen.getByText(artworkTypes[artwork.type]),
        ).toBeInTheDocument();
    });
});
