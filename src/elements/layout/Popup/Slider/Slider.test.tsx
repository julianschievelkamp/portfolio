import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { useStore } from "hooks/useStore";

import Slider from "./Slider";

vi.mock("data/artworkData", async () => await import("data/artworkFixtures"));

// The slider offset reveals the selected index
const getTransform = (container: HTMLElement) =>
    getComputedStyle(container.firstElementChild?.firstElementChild as Element)
        .transform;

describe("Slider", () => {
    beforeEach(() => {
        useStore.setState({ activeIndex: 0 });
    });

    it("renders the artworks as a list", () => {
        render(<Slider />);

        expect(screen.getByRole("list")).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(
            artworkData.length,
        );
    });

    it("selects an artwork on click", async () => {
        render(<Slider />);

        await userEvent.click(
            screen.getByRole("button", {
                name: `Show ${artworkData[2].title}`,
            }),
        );

        expect(useStore.getState().activeIndex).toBe(2);
    });

    it("keeps all artworks out of the tab order", () => {
        render(<Slider />);

        screen
            .getAllByRole("button")
            .forEach((button) =>
                expect(button).toHaveAttribute("tabindex", "-1"),
            );
    });

    it("moves the slider when the current artwork changes", () => {
        const { container } = render(<Slider />);
        const before = getTransform(container);

        act(() => useStore.setState({ activeIndex: 1 }));

        expect(getTransform(container)).not.toBe(before);
    });

    it("moves aria-current to the new artwork when the index changes", () => {
        render(<Slider />);
        const buttons = screen.getAllByRole("button");

        act(() => useStore.setState({ activeIndex: 1 }));

        expect(buttons[0]).toHaveAttribute("aria-current", "false");
        expect(buttons[0]).toHaveAttribute("tabindex", "-1");
        expect(buttons[1]).toHaveAttribute("aria-current", "true");
        expect(buttons[1]).toHaveAttribute("tabindex", "-1");
    });
});
