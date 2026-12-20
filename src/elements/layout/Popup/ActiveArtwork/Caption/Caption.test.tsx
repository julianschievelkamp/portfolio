import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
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

        expect(
            screen.getByText(`${photo.title}, ${photo.year}`),
        ).toBeInTheDocument();
    });

    it("renders the type of the artwork", () => {
        renderCaption();

        expect(screen.getByText(photo.type)).toBeInTheDocument();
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
