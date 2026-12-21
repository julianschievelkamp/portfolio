import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { useDialogOverlay } from "hooks/useDialogOverlay/useDialogOverlay";
import { useStore } from "hooks/useStore";
import { PRINT_REQUEST_VISIBLE_ATTRIBUTE } from "styles/global";

import PrintRequest from "./PrintRequest";

vi.mock("data/artworkData", async () => await import("data/artworkFixtures"));
// Opening and closing the dialog element is tested in the hook
vi.mock("hooks/useDialogOverlay/useDialogOverlay", () => ({
    useDialogOverlay: vi.fn(),
}));
// jsdom has no window.matchMedia, the layout switch is tested in RequestForm
vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: () => false }));

const printableIndex = artworkData.findIndex(({ print }) => print);
const plainIndex = artworkData.findIndex(({ print }) => !print);

const renderOpen = (activeIndex: number) => {
    useStore.setState({ activeIndex, printRequestOpen: true });
    render(<PrintRequest />);

    const dialog = document.querySelector("dialog");
    if (!dialog) throw new Error("Missing dialog");
    // The dialog is only opened by useDialogOverlay
    dialog.showModal();

    return dialog;
};

describe("PrintRequest", () => {
    beforeEach(() => {
        useStore.setState({ activeIndex: -1, printRequestOpen: false });
    });

    it("connects the dialog to the overlay hook", () => {
        const dialog = renderOpen(printableIndex);

        expect(useDialogOverlay).toHaveBeenCalledWith(
            { current: dialog },
            true,
            PRINT_REQUEST_VISIBLE_ATTRIBUTE,
        );
    });

    it("is named by its heading", () => {
        renderOpen(printableIndex);

        expect(
            screen.getByRole("dialog", { name: "Request a print" }),
        ).toBeInTheDocument();
    });

    it("renders no content for artworks without print data", () => {
        const dialog = renderOpen(plainIndex);

        expect(dialog).toBeEmptyDOMElement();
    });

    it("closes through the close button", async () => {
        renderOpen(printableIndex);

        await userEvent.click(
            screen.getByRole("button", { name: "Close print request" }),
        );

        expect(useStore.getState().printRequestOpen).toBe(false);
    });

    it("closes through the store on ESC instead of closing immediately", () => {
        const dialog = renderOpen(printableIndex);

        const notPrevented = fireEvent(
            dialog,
            new Event("cancel", { cancelable: true }),
        );

        expect(notPrevented).toBe(false);
        expect(dialog.open).toBe(true);
        expect(useStore.getState().printRequestOpen).toBe(false);
    });

    it("closes on a click beside the panel, but not inside", async () => {
        const dialog = renderOpen(printableIndex);

        await userEvent.click(screen.getByText("Request a print"));
        expect(useStore.getState().printRequestOpen).toBe(true);

        await userEvent.click(dialog);
        expect(useStore.getState().printRequestOpen).toBe(false);
    });

    it("starts with an empty form after switching artworks", async () => {
        renderOpen(printableIndex);
        const [firstSize] = screen.getAllByRole("radio");
        await userEvent.click(firstSize);

        act(() => useStore.setState({ activeIndex: plainIndex }));
        act(() => useStore.setState({ activeIndex: printableIndex }));

        screen
            .getAllByRole("radio")
            .forEach((radio) => expect(radio).not.toBeChecked());
    });
});
