import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData";

import ExportItem from "./ExportItem";

const artwork: ArtworkData = {
    alt: "Person standing in tall grass",
    aspectRatio: "2/3",
    image: { src: "/image.jpg", srcSet: "/image.jpg 1200w" },
    parallax: { kind: "single", depthMap: "/depth.png" },
    title: "MAYA II",
    type: "analog photograph",
    year: "2020",
};

const renderItem = (props: Partial<Parameters<typeof ExportItem>[0]> = {}) => {
    const onExport = vi.fn();
    render(
        <ExportItem
            artwork={artwork}
            isDisabled={false}
            onExport={onExport}
            progress={null}
            {...props}
        />,
    );

    return { onExport };
};

describe("ExportItem", () => {
    it("shows the artwork with its export format", () => {
        renderItem();

        expect(
            screen.getByRole("heading", { level: 2, name: "MAYA II" }),
        ).toBeInTheDocument();
        expect(
            screen.getByAltText("Person standing in tall grass"),
        ).toHaveAttribute("loading", "lazy");
        expect(
            screen.getByText("1080 × 1440 px, black margins"),
        ).toBeInTheDocument();
    });

    it("mentions no margins for formats Instagram shows as they are", () => {
        renderItem({ artwork: { ...artwork, aspectRatio: "1/1" } });

        expect(screen.getByText("1080 × 1080 px")).toBeInTheDocument();
    });

    it("starts the chosen export", async () => {
        const { onExport } = renderItem();

        await userEvent.click(
            screen.getByRole("button", { name: "Export video" }),
        );
        await userEvent.click(
            screen.getByRole("button", { name: "Export still" }),
        );

        expect(onExport.mock.calls).toEqual([["video"], ["still"]]);
    });

    it("offers no video for artworks without parallax effect", () => {
        renderItem({ artwork: { ...artwork, parallax: undefined } });

        expect(
            screen.queryByRole("button", { name: "Export video" }),
        ).not.toBeInTheDocument();
    });

    it("disables the buttons while an export runs", () => {
        renderItem({ isDisabled: true });

        screen
            .getAllByRole("button")
            .forEach((button) => expect(button).toBeDisabled());
    });

    it("shows the progress of a running recording", () => {
        renderItem({ progress: 0.25 });

        expect(
            screen.getByRole("progressbar", {
                name: "Recording progress of MAYA II",
            }),
        ).toHaveAttribute("value", "0.25");
    });
});
