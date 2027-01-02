import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkFixtures";
import { useStore } from "hooks/useStore";

import Slider from "./Slider";

vi.mock(
    "data/artworkData/artworkData",
    async () => await import("data/artworkData/artworkFixtures"),
);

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

    it("moves aria-current to the new artwork when the index changes", () => {
        render(<Slider />);
        const buttons = screen.getAllByRole("button");

        act(() => useStore.setState({ activeIndex: 1 }));

        expect(buttons[0]).toHaveAttribute("aria-current", "false");
        expect(buttons[1]).toHaveAttribute("aria-current", "true");
    });
});
