import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { artworkData } from "data/artworkFixtures";

import Caption from "./Caption";

const [photo] = artworkData;

const renderCaption = () => render(<Caption loadedArtwork={photo} />);

describe("Caption", () => {
    it("renders title and year", () => {
        renderCaption();

        expect(
            screen.getByText(`${photo.title}, ${photo.year}`),
        ).toBeInTheDocument();
    });

    it("renders the type of the artwork", () => {
        renderCaption();

        expect(screen.getByText(photo.type)).toBeInTheDocument();
    });

    it("offers a print request only for artworks with print data", () => {
        const printable = artworkData.find((artwork) => artwork.print);
        if (!printable) throw new Error("Missing fixture");

        const { rerender } = renderCaption();
        expect(
            screen.queryByRole("button", { name: /^print from/ }),
        ).not.toBeInTheDocument();

        rerender(<Caption loadedArtwork={printable} />);
        expect(
            screen.getByRole("button", { name: /^print from/ }),
        ).toBeInTheDocument();
    });
});
