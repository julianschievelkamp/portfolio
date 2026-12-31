import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useStore } from "hooks/useStore";

import Lightbox from "./Lightbox";

// Opening, closing and swapping are tested in their hooks
vi.mock("hooks/useArtworkSwap/useArtworkSwap", () => ({
    useArtworkSwap: vi.fn(),
}));
vi.mock("hooks/useDialogOverlay/useDialogOverlay", () => ({
    useDialogOverlay: vi.fn(),
}));
vi.mock("./Slider/Slider", () => ({
    default: () => <div data-testid="slider" />,
}));
vi.mock("./Artwork/Artwork", () => ({
    default: () => <div data-testid="active-artwork" />,
}));

describe("Lightbox", () => {
    beforeEach(() => {
        useStore.setState({ lightboxOpen: true });
    });

    it("renders a named dialog", () => {
        render(<Lightbox />);
        // The dialog is only opened by useDialogOverlay
        document.querySelector("dialog")?.showModal();

        expect(
            screen.getByRole("dialog", { name: "View artwork" }),
        ).toBeInTheDocument();
    });

    it("renders the slider only after the lightbox was opened once", () => {
        useStore.setState({ lightboxOpen: false });
        render(<Lightbox />);

        expect(screen.queryByTestId("slider")).not.toBeInTheDocument();

        act(() => useStore.setState({ lightboxOpen: true }));
        expect(screen.getByTestId("slider")).toBeInTheDocument();

        act(() => useStore.setState({ lightboxOpen: false }));
        expect(screen.getByTestId("slider")).toBeInTheDocument();
    });

    it("closes through the store on ESC instead of closing immediately", () => {
        render(<Lightbox />);
        const dialog = document.querySelector("dialog") as HTMLDialogElement;

        const event = new Event("cancel", { cancelable: true });
        act(() => {
            dialog.dispatchEvent(event);
        });

        expect(event.defaultPrevented).toBe(true);
        expect(useStore.getState().lightboxOpen).toBe(false);
    });

    it("updates the store when the dialog closes itself, e.g. via ESC", () => {
        render(<Lightbox />);
        const dialog = document.querySelector("dialog") as HTMLDialogElement;
        dialog.showModal();

        act(() => dialog.close());

        expect(useStore.getState().lightboxOpen).toBe(false);
    });

    // The backdrop has neither role nor label, it is the first child of the dialog
    const getBackdrop = () =>
        document.querySelector("dialog")?.firstElementChild as HTMLElement;

    it("closes the lightbox via the backdrop", () => {
        render(<Lightbox />);

        act(() => getBackdrop().click());

        expect(useStore.getState().lightboxOpen).toBe(false);
    });
});
