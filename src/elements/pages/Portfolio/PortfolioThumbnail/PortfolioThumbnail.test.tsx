import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { artworkData, artworkTypes } from "data/artworkData/artworkFixtures";

import PortfolioThumbnail from "./PortfolioThumbnail";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);

const artwork = artworkData[0];

const renderThumbnail = (index = 2) => {
    const onSelect = vi.fn();

    render(
        <PortfolioThumbnail
            index={index}
            artwork={artwork}
            onSelect={onSelect}
        />,
    );

    return { onSelect };
};

describe("PortfolioThumbnail", () => {
    it("keeps the image and the caption outside of the link", () => {
        renderThumbnail();

        const link = screen.getByRole("link", {
            name: `Show ${artwork.title}`,
        });
        const image = screen.getByRole("img", { name: artwork.alt });
        const caption = screen.getByText(
            `${artwork.title}, ${artwork.year} – ${artworkTypes[artwork.type]}`,
        );

        expect(link).not.toContainElement(image);
        expect(caption.tagName).toBe("FIGCAPTION");
        expect(link.closest("figure")).toContainElement(image);
        expect(link.closest("figure")).toContainElement(caption);
    });

    it("loads only the first image with high fetch priority", () => {
        renderThumbnail(0);

        const image = screen.getByRole("img", { name: artwork.alt });

        expect(image).toHaveAttribute("fetchpriority", "high");
        expect(image).toHaveAttribute("loading", "eager");
    });

    it("gives later images no high fetch priority", () => {
        renderThumbnail(1);

        expect(
            screen.getByRole("img", { name: artwork.alt }),
        ).not.toHaveAttribute("fetchpriority");
    });

    // Far below the fold, independent of the exact eager threshold
    it("loads images far down the list lazily", () => {
        renderThumbnail(100);

        expect(screen.getByRole("img", { name: artwork.alt })).toHaveAttribute(
            "loading",
            "lazy",
        );
    });

    it("reports its index on click", async () => {
        const { onSelect } = renderThumbnail();

        await userEvent.click(screen.getByRole("link"));

        expect(onSelect).toHaveBeenCalledWith(2);
    });

    it("links to the page of the artwork", () => {
        renderThumbnail();

        expect(screen.getByRole("link")).toHaveAttribute(
            "href",
            `/work/${artwork.slug}/`,
        );
    });

    it("hides plain clicks from the router of Vike", () => {
        const onDocumentClick = vi.fn();
        document.addEventListener("click", onDocumentClick);
        renderThumbnail();
        const link = screen.getByRole("link");
        const click = createEvent.click(link);

        fireEvent(link, click);
        document.removeEventListener("click", onDocumentClick);

        expect(click.defaultPrevented).toBe(true);
        expect(onDocumentClick).not.toHaveBeenCalled();
    });

    it("leaves clicks with a modifier key to the browser", () => {
        const { onSelect } = renderThumbnail();
        const link = screen.getByRole("link");
        const click = createEvent.click(link, { metaKey: true });

        fireEvent(link, click);

        expect(click.defaultPrevented).toBe(false);
        expect(onSelect).not.toHaveBeenCalled();
    });
});
