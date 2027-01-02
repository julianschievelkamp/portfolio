import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { artworkData, artworkTypes } from "data/artworkData/artworkFixtures";

import Header from "./Header";

const artwork = artworkData.find(({ print }) => print);
if (!artwork?.print) throw new Error("Missing fixture");
const { print } = artwork;

const introText = /Choose a size and I'll get back to you/;

describe("Header", () => {
    it("renders the title as h2", () => {
        render(<Header artwork={artwork} print={print} showIntro />);

        expect(
            screen.getByRole("heading", { level: 2, name: "Request a print" }),
        ).toBeInTheDocument();
    });

    it("names title, year and type", () => {
        render(<Header artwork={artwork} print={print} showIntro />);

        expect(screen.getByText(artwork.title)).toHaveTextContent(
            `${artwork.title} ${artwork.year}`,
        );
        expect(
            screen.getByText(artworkTypes[artwork.type]),
        ).toBeInTheDocument();
    });

    it("shows the intro text", () => {
        render(<Header artwork={artwork} print={print} showIntro />);

        expect(screen.getByText(introText)).toBeInTheDocument();
    });

    it("hides the intro text", () => {
        render(<Header artwork={artwork} print={print} showIntro={false} />);

        expect(screen.queryByText(introText)).not.toBeInTheDocument();
    });
});
