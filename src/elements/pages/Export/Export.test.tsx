import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkData/artworkData";
import {
    type ExportStatus,
    useParallaxExport,
} from "hooks/useParallaxExport/useParallaxExport";

import Export from "./Export";

vi.mock("hooks/useParallaxExport/useParallaxExport", () => ({
    useParallaxExport: vi.fn(),
}));

const startExport = vi.fn();

const mockStatus = (status: ExportStatus) =>
    vi.mocked(useParallaxExport).mockReturnValue({ startExport, status });

const [firstArtwork, secondArtwork] = artworkData;

describe("Export", () => {
    beforeEach(() => {
        mockStatus({ state: "idle" });
    });

    it("lists every artwork below a single main heading", () => {
        render(<Export />);

        expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
        expect(screen.getAllByRole("listitem")).toHaveLength(
            artworkData.length,
        );
    });

    it("exports the artwork whose button was pressed", async () => {
        render(<Export />);

        const item = screen.getByRole("article", { name: firstArtwork.title });
        await userEvent.click(
            within(item).getByRole("button", { name: "Export still" }),
        );

        expect(startExport).toHaveBeenCalledWith(firstArtwork, "still");
    });

    it("shows the progress only for the running export and locks all buttons", () => {
        mockStatus({
            state: "running",
            title: firstArtwork.title,
            task: "video",
            progress: 0.5,
        });
        render(<Export />);

        expect(screen.getAllByRole("progressbar")).toHaveLength(1);
        expect(
            within(
                screen.getByRole("article", { name: secondArtwork.title }),
            ).queryByRole("progressbar"),
        ).not.toBeInTheDocument();
        screen
            .getAllByRole("button")
            .forEach((button) => expect(button).toBeDisabled());
        expect(screen.getByRole("status")).toHaveTextContent(
            `Exporting the video of ${firstArtwork.title}`,
        );
    });

    it("announces the saved file", () => {
        mockStatus({
            state: "done",
            title: firstArtwork.title,
            task: "still",
            fileName: "aura.jpg",
        });
        render(<Export />);

        expect(screen.getByRole("status")).toHaveTextContent("Saved aura.jpg");
    });

    it("announces a failed export with its reason", () => {
        mockStatus({
            state: "failed",
            title: firstArtwork.title,
            task: "video",
            message: "No WebGL.",
        });
        render(<Export />);

        expect(screen.getByRole("status")).toHaveTextContent(
            `Export of ${firstArtwork.title} failed: No WebGL.`,
        );
    });
});
