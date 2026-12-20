import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useStore } from "hooks/useStore";
import { PRINT_REQUEST_VISIBLE_ATTRIBUTE } from "styles/global";
import { TRANSITION_DEFAULT } from "styles/variables";

import { usePrintRequestOverlay } from "./usePrintRequestOverlay";

describe("usePrintRequestOverlay", () => {
    let dialog: HTMLDialogElement;

    const renderOverlay = () =>
        renderHook(() => usePrintRequestOverlay({ current: dialog }));

    const setOpen = (open: boolean) =>
        act(() => useStore.setState({ printRequestOpen: open }));

    const finishTransition = () =>
        act(() => {
            vi.advanceTimersByTime(TRANSITION_DEFAULT);
        });

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        // Frames run synchronously so the shown state is set immediately
        vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
            callback();
            return 1;
        });
        vi.stubGlobal("cancelAnimationFrame", vi.fn());

        dialog = document.createElement("dialog");
        dialog.tabIndex = -1;
        document.body.append(dialog);
        useStore.setState({ printRequestOpen: true });
    });

    afterEach(() => {
        dialog.remove();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("opens the dialog as modal and focuses it", () => {
        const focus = vi.spyOn(dialog, "focus");
        renderOverlay();

        expect(dialog.open).toBe(true);
        expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    });

    it("marks the dialog as shown after opening", () => {
        renderOverlay();

        expect(dialog).toHaveAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE, "true");
    });

    it("leaves the dialog closed while the print request is closed", () => {
        useStore.setState({ printRequestOpen: false });
        renderOverlay();

        expect(dialog.open).toBe(false);
        expect(dialog).not.toHaveAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE);
    });

    it("closes the dialog only after the fade-out transition", () => {
        renderOverlay();

        setOpen(false);
        expect(dialog).not.toHaveAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE);
        expect(dialog.open).toBe(true);

        finishTransition();
        expect(dialog.open).toBe(false);
    });

    it("stays open when it is reopened during the fade-out", () => {
        renderOverlay();

        setOpen(false);
        setOpen(true);
        finishTransition();

        expect(dialog.open).toBe(true);
        expect(dialog).toHaveAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE, "true");
    });
});
