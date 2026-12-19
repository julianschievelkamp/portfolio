import { beforeEach, describe, expect, it, vi } from "vitest";

import { useStore } from "./useStore";

vi.mock("data/artworkData", async () => await import("data/artworkFixtures"));

describe("useStore", () => {
    beforeEach(() => {
        useStore.setState({
            activeIndex: 0,
            popupOpen: true,
            printRequestOpen: true,
        });
    });

    it("wraps the active index around the number of artworks", () => {
        useStore.getState().setActiveIndex(-1);

        expect(useStore.getState().activeIndex).toBe(2);
    });

    it("closes the print request when the artwork changes", () => {
        useStore.getState().setActiveIndex(1);

        expect(useStore.getState().printRequestOpen).toBe(false);
    });

    it("closes the print request together with the popup", () => {
        useStore.getState().setPopupOpen(false);

        expect(useStore.getState()).toMatchObject({
            popupOpen: false,
            printRequestOpen: false,
        });
    });

    it("keeps the print request untouched when the popup opens", () => {
        useStore.getState().setPopupOpen(true);

        expect(useStore.getState().printRequestOpen).toBe(true);
    });
});
