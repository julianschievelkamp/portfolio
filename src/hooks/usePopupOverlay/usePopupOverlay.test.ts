import { act, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useStore } from "hooks/useStore";
import { POPUP_VISIBLE_ATTRIBUTE } from "styles/global";
import { TRANSITION_DEFAULT } from "styles/variables";

import { usePopupOverlay } from "./usePopupOverlay";

describe("usePopupOverlay", () => {
    let dialog: HTMLDialogElement;
    let trigger: HTMLButtonElement;

    const renderOverlay = () => {
        const popupRef = { current: dialog };

        return renderHook(() => usePopupOverlay(popupRef));
    };

    const closePopup = () => act(() => useStore.setState({ popupOpen: false }));

    const finishTransition = () =>
        act(() => {
            vi.advanceTimersByTime(TRANSITION_DEFAULT);
        });

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        // Frames run synchronously so the visible state is set immediately
        vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
            callback();
            return 1;
        });
        vi.stubGlobal("cancelAnimationFrame", vi.fn());

        dialog = document.createElement("dialog");
        dialog.tabIndex = -1;
        trigger = document.createElement("button");
        document.body.append(trigger, dialog);
        useStore.setState({ popupOpen: true });
    });

    afterEach(() => {
        dialog.remove();
        trigger.remove();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("opens the dialog as modal and focuses it", () => {
        const focus = vi.spyOn(dialog, "focus");
        renderOverlay();

        expect(dialog.open).toBe(true);
        expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    });

    it("marks the dialog as visible after opening", () => {
        renderOverlay();

        expect(dialog).toHaveAttribute(POPUP_VISIBLE_ATTRIBUTE, "true");
    });

    it("leaves the dialog closed while the popup is closed", () => {
        useStore.setState({ popupOpen: false });
        renderOverlay();

        expect(dialog.open).toBe(false);
        expect(dialog).not.toHaveAttribute(POPUP_VISIBLE_ATTRIBUTE);
    });

    it("closes the dialog only after the fade-out transition", () => {
        renderOverlay();

        closePopup();
        expect(dialog).not.toHaveAttribute(POPUP_VISIBLE_ATTRIBUTE);
        expect(dialog.open).toBe(true);

        finishTransition();
        expect(dialog.open).toBe(false);
    });

    it("stays open when the popup is reopened during the transition", () => {
        renderOverlay();

        closePopup();
        act(() => useStore.setState({ popupOpen: true }));
        finishTransition();

        expect(dialog.open).toBe(true);
        expect(dialog).toHaveAttribute(POPUP_VISIBLE_ATTRIBUTE, "true");
    });

    it("removes the restored focus after closing without ESC", () => {
        renderOverlay();
        trigger.focus();

        closePopup();
        finishTransition();

        expect(trigger).not.toHaveFocus();
    });

    it("keeps the restored focus for keyboard users who closed via ESC", () => {
        renderOverlay();
        trigger.focus();

        fireEvent.keyDown(document, { key: "Escape" });
        closePopup();
        finishTransition();

        expect(trigger).toHaveFocus();
    });
});
