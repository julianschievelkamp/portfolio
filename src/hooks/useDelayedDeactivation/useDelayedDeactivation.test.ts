import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDelayedDeactivation } from "./useDelayedDeactivation";

const DELAY = 300;

const renderDeactivation = (isActive: boolean) =>
    renderHook(
        ({ active }: { active: boolean }) =>
            useDelayedDeactivation(active, DELAY),
        { initialProps: { active: isActive } },
    );

describe("useDelayedDeactivation", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("follows the initial state", () => {
        expect(renderDeactivation(true).result.current).toBe(true);
        expect(renderDeactivation(false).result.current).toBe(false);
    });

    it("turns on immediately", () => {
        const { rerender, result } = renderDeactivation(false);

        rerender({ active: true });

        expect(result.current).toBe(true);
    });

    it("only turns off after the delay", () => {
        const { rerender, result } = renderDeactivation(true);

        rerender({ active: false });
        act(() => vi.advanceTimersByTime(DELAY - 1));
        expect(result.current).toBe(true);

        act(() => vi.advanceTimersByTime(1));
        expect(result.current).toBe(false);
    });

    it("stays on when turned on again within the delay", () => {
        const { rerender, result } = renderDeactivation(true);

        rerender({ active: false });
        act(() => vi.advanceTimersByTime(DELAY / 2));
        rerender({ active: true });
        act(() => vi.advanceTimersByTime(DELAY));

        expect(result.current).toBe(true);
    });
});
