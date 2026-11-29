import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { portfolioData } from "data/portfolioFixtures";

import Caption from "./Caption";

const [photo] = portfolioData;

const renderCaption = () =>
    render(
        <Caption
            loadedItem={photo}
            currentMode="still"
            setCurrentMode={vi.fn()}
        />,
    );

describe("Caption", () => {
    it("renders title and year", () => {
        renderCaption();

        expect(
            screen.getByText(`${photo.title}, ${photo.year}`),
        ).toBeInTheDocument();
    });

    it("renders the type of the item", () => {
        renderCaption();

        expect(screen.getByText(photo.type)).toBeInTheDocument();
    });
});
