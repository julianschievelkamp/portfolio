import { fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCROLL_ALLOWED_ATTRIBUTE } from "styles/global";

import { useScrollLock } from "./useScrollLock";

// jsdom has no layout, so the scroll dimensions of the area are set by hand
const createScrollArea = (scrollHeight: number, clientHeight: number) => {
    const area = document.createElement("div");
    area.setAttribute(SCROLL_ALLOWED_ATTRIBUTE, "");
    Object.defineProperty(area, "scrollHeight", { value: scrollHeight });
    Object.defineProperty(area, "clientHeight", { value: clientHeight });

    const child = document.createElement("p");
    area.appendChild(child);
    document.body.appendChild(area);

    return { area, child };
};

const setScrollPosition = (y: number) =>
    Object.defineProperty(window, "scrollY", {
        value: y,
        configurable: true,
        writable: true,
    });

describe("useScrollLock", () => {
    beforeEach(() => {
        setScrollPosition(0);
        vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    });

    afterEach(() => {
        document.body.innerHTML = "";
        setScrollPosition(0);
    });

    it.each(["wheel", "touchMove"] as const)(
        "prevents %s scrolling outside of allowed areas while active",
        (event) => {
            renderHook(() => useScrollLock(true));

            const notPrevented = fireEvent[event](document.body);

            expect(notPrevented).toBe(false);
        },
    );

    it("allows scrolling inside a scrollable allowed area", () => {
        const { child } = createScrollArea(200, 100);
        renderHook(() => useScrollLock(true));

        expect(fireEvent.wheel(child)).toBe(true);
        expect(fireEvent.touchMove(child)).toBe(true);
    });

    it("prevents scrolling inside an allowed area without overflow", () => {
        const { child } = createScrollArea(100, 100);
        renderHook(() => useScrollLock(true));

        expect(fireEvent.wheel(child)).toBe(false);
    });

    it("resets any scroll movement that still occurred", () => {
        renderHook(() => useScrollLock(true));

        setScrollPosition(50);
        fireEvent.scroll(window);

        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    });

    it("does nothing while inactive", () => {
        renderHook(() => useScrollLock(false));

        setScrollPosition(50);
        fireEvent.scroll(window);

        expect(fireEvent.wheel(document.body)).toBe(true);
        expect(window.scrollTo).not.toHaveBeenCalled();
    });

    it("releases the lock once it becomes inactive", () => {
        const { rerender } = renderHook(({ active }) => useScrollLock(active), {
            initialProps: { active: true },
        });

        rerender({ active: false });

        expect(fireEvent.wheel(document.body)).toBe(true);
    });
});
