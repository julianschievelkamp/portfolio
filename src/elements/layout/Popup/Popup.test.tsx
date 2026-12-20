import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useArtworkSwap } from "hooks/useArtworkSwap/useArtworkSwap";
import { useDialogOverlay } from "hooks/useDialogOverlay/useDialogOverlay";
import { useStore } from "hooks/useStore";
import { POPUP_VISIBLE_ATTRIBUTE } from "styles/global";

import Popup from "./Popup";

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
vi.mock("./ActiveArtwork/ActiveArtwork", () => ({
    default: () => <div data-testid="active-artwork" />,
}));
vi.mock("./PrintRequest/PrintRequest", () => ({
    default: () => <div data-testid="print-request" />,
}));

describe("Popup", () => {
    beforeEach(() => {
        useStore.setState({ popupOpen: true });
    });

    it("renders a named dialog", () => {
        render(<Popup />);
        // The dialog is only opened by useDialogOverlay
        document.querySelector("dialog")?.showModal();

        expect(
            screen.getByRole("dialog", { name: "Popup" }),
        ).toBeInTheDocument();
    });

    it("connects the dialog to the overlay and swap hooks", () => {
        render(<Popup />);
        const dialog = document.querySelector("dialog");

        expect(useDialogOverlay).toHaveBeenCalledWith(
            { current: dialog },
            true,
            POPUP_VISIBLE_ATTRIBUTE,
        );
        expect(useArtworkSwap).toHaveBeenCalledWith({ current: dialog });
    });

    it("renders the slider only after the popup was opened once", () => {
        useStore.setState({ popupOpen: false });
        render(<Popup />);

        expect(screen.queryByTestId("slider")).not.toBeInTheDocument();

        act(() => useStore.setState({ popupOpen: true }));
        expect(screen.getByTestId("slider")).toBeInTheDocument();

        act(() => useStore.setState({ popupOpen: false }));
        expect(screen.getByTestId("slider")).toBeInTheDocument();
    });

    it("renders the print request beside the dialog once it was opened", () => {
        useStore.setState({ popupOpen: false });
        render(<Popup />);

        expect(screen.queryByTestId("print-request")).not.toBeInTheDocument();

        act(() => useStore.setState({ popupOpen: true }));
        const printRequest = screen.getByTestId("print-request");
        expect(printRequest.closest("dialog")).toBeNull();
    });

    it("closes through the store on ESC instead of closing immediately", () => {
        render(<Popup />);
        const dialog = document.querySelector("dialog") as HTMLDialogElement;

        const event = new Event("cancel", { cancelable: true });
        act(() => {
            dialog.dispatchEvent(event);
        });

        expect(event.defaultPrevented).toBe(true);
        expect(useStore.getState().popupOpen).toBe(false);
    });

    it("updates the store when the dialog closes itself, e.g. via ESC", () => {
        render(<Popup />);
        const dialog = document.querySelector("dialog") as HTMLDialogElement;
        dialog.showModal();

        act(() => dialog.close());

        expect(useStore.getState().popupOpen).toBe(false);
    });

    // The backdrop has neither role nor label, it is the first child of the dialog
    const getBackdrop = () =>
        document.querySelector("dialog")?.firstElementChild as HTMLElement;

    it("closes the popup via the backdrop", () => {
        render(<Popup />);

        act(() => getBackdrop().click());

        expect(useStore.getState().popupOpen).toBe(false);
    });
});
