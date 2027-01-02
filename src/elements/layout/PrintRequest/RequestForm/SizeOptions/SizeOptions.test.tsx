import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { PrintSize } from "data/artworkData/artworkData";

import SizeOptions from "./SizeOptions";

const sizes: PrintSize[] = [
    { width: 30, height: 40, price: 180, edition: 15 },
    { width: 45, height: 60, price: 300, edition: 10 },
];

const renderOptions = (selectedIndex: number | null = null) => {
    const onSelect = vi.fn();
    render(
        <SizeOptions
            name="size"
            selectedIndex={selectedIndex}
            sizes={sizes}
            onSelect={onSelect}
        />,
    );

    return onSelect;
};

describe("SizeOptions", () => {
    it("groups the sizes under a legend", () => {
        renderOptions();

        expect(screen.getByRole("group", { name: "Size" })).toBeInTheDocument();
    });

    it("offers one required radio per size with price and edition", () => {
        renderOptions();

        const radios = screen.getAllByRole("radio");
        expect(radios).toHaveLength(2);
        radios.forEach((radio) => {
            expect(radio).toBeRequired();
            expect(radio).toHaveAttribute("name", "size");
        });

        expect(
            screen.getByRole("radio", {
                name: /30 × 40 cm.*€180.*edition of 15/,
            }),
        ).toBeInTheDocument();
    });

    it("preselects no size", () => {
        renderOptions();

        screen
            .getAllByRole("radio")
            .forEach((radio) => expect(radio).not.toBeChecked());
    });

    it("marks the selected size as checked", () => {
        renderOptions(1);

        expect(screen.getByRole("radio", { name: /45 × 60 cm/ })).toBeChecked();
    });

    it("reports the index of a chosen size", async () => {
        const onSelect = renderOptions();

        await userEvent.click(screen.getByText("45 × 60 cm"));

        expect(onSelect).toHaveBeenCalledWith(1);
    });
});
