import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData, artworkTypes } from "data/artworkData/artworkFixtures";
import { useMediaQuery } from "hooks/useMediaQuery";

import Caption from "./Caption";

vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: vi.fn() }));

const [photo] = artworkData;

const printable = artworkData.find((artwork) => artwork.print);

const renderCaption = () => render(<Caption loadedArtwork={photo} />);

describe("Caption", () => {
    beforeEach(() => {
        vi.mocked(useMediaQuery).mockReturnValue(false);
    });

    it("renders title and year", () => {
        renderCaption();

        expect(screen.getByText(photo.title)).toHaveTextContent(
            `${photo.title} ${photo.year}`,
        );
    });

    it("renders the long type of the artwork in landscape", () => {
        renderCaption();

        expect(screen.getByText(artworkTypes[photo.type])).toBeInTheDocument();
        expect(screen.queryByText(photo.type)).not.toBeInTheDocument();
    });

    it("renders the short type of printable artworks in portrait", () => {
        if (!printable) throw new Error("Missing fixture");
        vi.mocked(useMediaQuery).mockReturnValue(true);

        render(<Caption loadedArtwork={printable} />);

        expect(screen.getByText(printable.type)).toBeInTheDocument();
        expect(
            screen.queryByText(artworkTypes[printable.type]),
        ).not.toBeInTheDocument();
    });

    it("keeps the long type of artworks without print data in portrait", () => {
        vi.mocked(useMediaQuery).mockReturnValue(true);
        renderCaption();

        expect(screen.getByText(artworkTypes[photo.type])).toBeInTheDocument();
        expect(screen.queryByText(photo.type)).not.toBeInTheDocument();
    });

    it("offers a print request only for artworks with print data", () => {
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

    it.each([
        { orientation: "landscape", isPortrait: false, printFirst: false },
        { orientation: "portrait", isPortrait: true, printFirst: true },
    ])(
        "orders the print link by the visual layout in $orientation",
        ({ isPortrait, printFirst }) => {
            if (!printable) throw new Error("Missing fixture");
            vi.mocked(useMediaQuery).mockReturnValue(isPortrait);

            render(<Caption loadedArtwork={printable} />);

            const printLink = screen.getByRole("button", {
                name: /^print from/,
            });
            const [firstControl] = screen.getAllByRole("button", {
                pressed: true,
            });
            const isPrintBeforeControls = Boolean(
                printLink.compareDocumentPosition(firstControl) &
                Node.DOCUMENT_POSITION_FOLLOWING,
            );

            expect(isPrintBeforeControls).toBe(printFirst);
        },
    );
});
