import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TRANSITION_DEFAULT } from "styles/variables";

import { useDialogOverlay } from "./useDialogOverlay";

const VISIBLE_ATTRIBUTE = "data-visible";

describe("useDialogOverlay", () => {
    let dialog: HTMLDialogElement;
    let trigger: HTMLButtonElement;

    const renderOverlay = (isOpen = true) => {
        // Stable across renders like a ref from useRef
        const dialogRef = { current: dialog };

        return renderHook(
            ({ open }) => useDialogOverlay(dialogRef, open, VISIBLE_ATTRIBUTE),
            { initialProps: { open: isOpen } },
        );
    };

    const pressEscape = (target = dialog) =>
        target.dispatchEvent(new Event("cancel", { cancelable: true }));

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
    });

    afterEach(() => {
        document.body.replaceChildren();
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

        expect(dialog).toHaveAttribute(VISIBLE_ATTRIBUTE, "true");
    });

    it("leaves the dialog closed while it is not open", () => {
        renderOverlay(false);

        expect(dialog.open).toBe(false);
        expect(dialog).not.toHaveAttribute(VISIBLE_ATTRIBUTE);
    });

    it("closes the dialog only after the fade-out transition", () => {
        const { rerender } = renderOverlay();

        rerender({ open: false });
        expect(dialog).not.toHaveAttribute(VISIBLE_ATTRIBUTE);
        expect(dialog.open).toBe(true);

        finishTransition();
        expect(dialog.open).toBe(false);
    });

    it("stays open when it is reopened during the transition", () => {
        const { rerender } = renderOverlay();

        rerender({ open: false });
        rerender({ open: true });
        finishTransition();

        expect(dialog.open).toBe(true);
        expect(dialog).toHaveAttribute(VISIBLE_ATTRIBUTE, "true");
    });

    it("removes the restored focus after closing without ESC", () => {
        const { rerender } = renderOverlay();
        trigger.focus();

        rerender({ open: false });
        finishTransition();

        expect(trigger).not.toHaveFocus();
    });

    it("keeps the restored focus for keyboard users who closed via ESC", () => {
        const { rerender } = renderOverlay();
        trigger.focus();

        pressEscape();
        rerender({ open: false });
        finishTransition();

        expect(trigger).toHaveFocus();
    });

    it("keeps the restored focus when the component closes on cancel first", () => {
        let close = () => {};
        // Registered before the hook, like the component's onCancel
        dialog.addEventListener("cancel", () => close());

        const { rerender } = renderOverlay();
        close = () => rerender({ open: false });
        trigger.focus();

        pressEscape();
        finishTransition();

        expect(trigger).toHaveFocus();
    });

    it("forgets an ESC from an earlier opening", () => {
        const { rerender } = renderOverlay();

        pressEscape();
        rerender({ open: false });
        finishTransition();

        rerender({ open: true });
        trigger.focus();
        rerender({ open: false });
        finishTransition();

        expect(trigger).not.toHaveFocus();
    });

    it("ignores an ESC on another dialog", () => {
        const otherDialog = document.createElement("dialog");
        document.body.append(otherDialog);

        const { rerender } = renderOverlay();
        trigger.focus();

        pressEscape(otherDialog);
        rerender({ open: false });
        finishTransition();

        expect(trigger).not.toHaveFocus();
    });
});
