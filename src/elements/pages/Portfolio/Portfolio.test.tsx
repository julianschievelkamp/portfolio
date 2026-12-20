import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { useStore } from "hooks/useStore";

import Portfolio from "./Portfolio";

vi.mock("data/artworkData", async () => await import("data/artworkFixtures"));
vi.mock("elements/layout/Popup/Popup", () => ({
    default: () => <div data-testid="popup" />,
}));
vi.mock("elements/layout/PrintRequest/PrintRequest", () => ({
    default: () => <div data-testid="print-request" />,
}));

describe("Portfolio", () => {
    beforeEach(() => {
        useStore.setState({
            activeIndex: 0,
            popupOpen: false,
            sidebarOpen: false,
        });
    });

    it("selects the artwork and opens the popup on click", async () => {
        render(<Portfolio />);

        await userEvent.click(
            screen.getByRole("button", {
                name: `Show ${artworkData[2].title}`,
            }),
        );

        expect(useStore.getState().activeIndex).toBe(2);
        expect(useStore.getState().popupOpen).toBe(true);
    });

    it("renders the print request outside of the popup", () => {
        render(<Portfolio />);

        const printRequest = screen.getByTestId("print-request");
        expect(printRequest).toBeInTheDocument();
        expect(screen.getByTestId("popup").contains(printRequest)).toBe(false);
    });

    it("opens the popup with the keyboard", async () => {
        render(<Portfolio />);

        await userEvent.tab();
        await userEvent.keyboard("{Enter}");

        expect(useStore.getState().activeIndex).toBe(0);
        expect(useStore.getState().popupOpen).toBe(true);
    });
});
