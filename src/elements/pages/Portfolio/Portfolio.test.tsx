import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { useStore } from "hooks/useStore";

import Portfolio from "./Portfolio";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);
vi.mock("hooks/useArtworkRoute/useArtworkRoute", () => ({
    useArtworkRoute: vi.fn(),
}));
vi.mock("elements/layout/Lightbox/Lightbox", () => ({
    default: () => <div data-testid="lightbox" />,
}));
vi.mock("elements/layout/PrintRequest/PrintRequest", () => ({
    default: () => <div data-testid="print-request" />,
}));

describe("Portfolio", () => {
    beforeEach(() => {
        useStore.setState({
            activeIndex: 0,
            lightboxOpen: false,
            sidebarOpen: false,
        });
    });

    it("selects the artwork and opens the lightbox on click", async () => {
        render(<Portfolio />);

        await userEvent.click(
            screen.getByRole("link", {
                name: `Show ${artworkData[2].title}`,
            }),
        );

        expect(useStore.getState().activeIndex).toBe(2);
        expect(useStore.getState().lightboxOpen).toBe(true);
    });

    it("renders the print request outside of the lightbox", () => {
        render(<Portfolio />);

        const printRequest = screen.getByTestId("print-request");
        expect(printRequest).toBeInTheDocument();
        expect(screen.getByTestId("lightbox").contains(printRequest)).toBe(
            false,
        );
    });
});
