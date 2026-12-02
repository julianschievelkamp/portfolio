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
});
