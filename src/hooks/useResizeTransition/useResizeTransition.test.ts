import { act, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TRANSITION_DEFAULT } from "styles/variables";

import { useResizeTransition } from "./useResizeTransition";

const INITIAL_WIDTH = 1024;

const setWidth = (width: number) =>
    Object.defineProperty(window, "innerWidth", {
        value: width,
        configurable: true,
        writable: true,
    });

const hasNoTransition = () => document.body.classList.contains("no-transition");

const advance = (ms: number) =>
    act(() => {
        vi.advanceTimersByTime(ms);
    });

describe("useResizeTransition", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        setWidth(INITIAL_WIDTH);
    });

    afterEach(() => {
        vi.useRealTimers();
        setWidth(INITIAL_WIDTH);
        document.body.classList.remove("no-transition");
    });

    it("disables transitions for a short time when the width changes", () => {
        renderHook(() => useResizeTransition());

        setWidth(800);
        fireEvent(window, new Event("resize"));
        expect(hasNoTransition()).toBe(true);

        advance(TRANSITION_DEFAULT);
        expect(hasNoTransition()).toBe(false);
    });

    it("ignores resizes that only change the height", () => {
        renderHook(() => useResizeTransition());

        fireEvent(window, new Event("resize"));

        expect(hasNoTransition()).toBe(false);
    });

    it("disables transitions on an orientation change", () => {
        renderHook(() => useResizeTransition());

        fireEvent(window, new Event("orientationchange"));

        expect(hasNoTransition()).toBe(true);
    });

    it("keeps transitions disabled while resizing continues", () => {
        renderHook(() => useResizeTransition());

        setWidth(800);
        fireEvent(window, new Event("resize"));
        advance(TRANSITION_DEFAULT * 0.75);
        setWidth(700);
        fireEvent(window, new Event("resize"));
        advance(TRANSITION_DEFAULT * 0.75);
        expect(hasNoTransition()).toBe(true);

        advance(TRANSITION_DEFAULT * 0.25);
        expect(hasNoTransition()).toBe(false);
    });

    it("stops listening on unmount", () => {
        const { unmount } = renderHook(() => useResizeTransition());

        unmount();
        setWidth(800);
        fireEvent(window, new Event("resize"));

        expect(hasNoTransition()).toBe(false);
    });
});
