import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import type { PrintData } from "data/artworkData/artworkData";
import { useStore } from "hooks/useStore";

import PrintLink from "./PrintLink";

const print: PrintData = {
    preview: "preview.jpg",
    sizes: [
        { width: 45, height: 60, price: 300, edition: 10 },
        { width: 30, height: 40, price: 180, edition: 15 },
    ],
};

describe("PrintLink", () => {
    beforeEach(() => {
        useStore.setState({ printRequestOpen: false });
    });

    it("shows the lowest price of all sizes", () => {
        render(<PrintLink print={print} />);

        expect(
            screen.getByRole("button", { name: "print from €180" }),
        ).toBeInTheDocument();
    });

    it("announces that it opens a dialog", () => {
        render(<PrintLink print={print} />);

        expect(screen.getByRole("button")).toHaveAttribute(
            "aria-haspopup",
            "dialog",
        );
    });

    it("opens the print request", async () => {
        render(<PrintLink print={print} />);

        await userEvent.click(screen.getByRole("button"));

        expect(useStore.getState().printRequestOpen).toBe(true);
    });

    it("renders nothing without sizes", () => {
        const { container } = render(
            <PrintLink print={{ ...print, sizes: [] }} />,
        );

        expect(container).toBeEmptyDOMElement();
    });
});
