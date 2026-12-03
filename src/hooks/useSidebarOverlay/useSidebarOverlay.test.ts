import { fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useStore } from "hooks/useStore";

import { useSidebarOverlay } from "./useSidebarOverlay";

describe("useSidebarOverlay", () => {
    let toggle: HTMLButtonElement;

    beforeEach(() => {
        toggle = document.createElement("button");
        toggle.id = "sidebar-toggle";
        document.body.appendChild(toggle);
        useStore.setState({ sidebarOpen: true });
    });

    afterEach(() => {
        toggle.remove();
    });

    it("closes the sidebar with Escape and returns focus to the toggle", () => {
        renderHook(() => useSidebarOverlay());

        fireEvent.keyDown(document, { key: "Escape" });

        expect(useStore.getState().sidebarOpen).toBe(false);
        expect(toggle).toHaveFocus();
    });

    it("ignores other keys", () => {
        renderHook(() => useSidebarOverlay());

        fireEvent.keyDown(document, { key: "Enter" });

        expect(useStore.getState().sidebarOpen).toBe(true);
        expect(toggle).not.toHaveFocus();
    });

    it("ignores Escape while the sidebar is closed", () => {
        useStore.setState({ sidebarOpen: false });
        renderHook(() => useSidebarOverlay());

        fireEvent.keyDown(document, { key: "Escape" });

        expect(toggle).not.toHaveFocus();
    });
});
