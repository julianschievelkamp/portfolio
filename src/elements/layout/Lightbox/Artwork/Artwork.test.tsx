import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { artworkData } from "data/artworkData/artworkFixtures";
import type { ArtworkMode } from "hooks/useStore";
import { useArtworkLoad } from "hooks/useArtworkLoad/useArtworkLoad";
import { useArtworkMode } from "hooks/useArtworkMode/useArtworkMode";
import { useStore } from "hooks/useStore";

import Artwork from "./Artwork";

// Loading, reveal and mode logic are tested in their hooks
vi.mock("hooks/useArtworkLoad/useArtworkLoad", () => ({
    useArtworkLoad: vi.fn(),
}));
vi.mock("hooks/useArtworkMode/useArtworkMode", () => ({
    useArtworkMode: vi.fn(),
}));
// jsdom has no window.matchMedia, the caption order is tested in Caption
vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: () => false }));
vi.mock("elements/components/Parallax/Parallax", () => ({
    default: ({ isActive }: { isActive: boolean }) => (
        <canvas data-testid="parallax" data-active={isActive} />
    ),
}));
vi.mock("elements/components/Video/Video", () => ({
    default: ({
        ariaLabel,
        isActive,
    }: {
        ariaLabel: string;
        isActive: boolean;
    }) => <video aria-label={ariaLabel} data-active={isActive} />,
}));

const [photo, video, withParallax] = artworkData;

const setLoadedImage = vi.fn();

const renderArtwork = (
    loadedArtwork: ArtworkData | undefined,
    {
        isArtworkRevealed = true,
        isArtworkShown = true,
        mode = "still" as ArtworkMode,
    } = {},
) => {
    vi.mocked(useArtworkLoad).mockReturnValue({
        loadedArtwork,
        isArtworkRevealed,
        isArtworkShown,
        setLoadedImage,
    });
    vi.mocked(useArtworkMode).mockReturnValue(mode);

    return render(<Artwork />);
};

describe("Artwork", () => {
    beforeEach(() => {
        setLoadedImage.mockClear();
        useStore.setState({
            printRequestOpen: false,
            isMuted: true,
        });
    });

    it("renders nothing while no artwork is loaded", () => {
        const { container } = renderArtwork(undefined);

        expect(container).toBeEmptyDOMElement();
    });

    it("renders the image of the loaded artwork with its alt text", () => {
        renderArtwork(photo);

        expect(screen.getByAltText(photo.alt)).toHaveAttribute(
            "src",
            photo.image.src,
        );
    });

    it("renders the video only for artworks with video", () => {
        const { unmount } = renderArtwork(video);
        expect(screen.getByLabelText(video.title)).toBeInTheDocument();
        unmount();

        renderArtwork(photo);
        expect(screen.queryByLabelText(video.title)).not.toBeInTheDocument();
    });

    it("renders the depth effect only for artworks with parallax data", () => {
        const { unmount } = renderArtwork(withParallax);
        expect(screen.getByTestId("parallax")).toBeInTheDocument();
        unmount();

        renderArtwork(photo);
        expect(screen.queryByTestId("parallax")).not.toBeInTheDocument();
    });

    it.each(["load", "error"] as const)(
        "reports the image as loaded on the %s event",
        (event) => {
            renderArtwork(photo);

            fireEvent[event](screen.getByAltText(photo.alt));

            expect(setLoadedImage).toHaveBeenCalledWith(photo.image.src);
        },
    );

    it.each([
        {
            effect: "video",
            mode: "motion",
            isArtworkShown: true,
            printRequestOpen: false,
            active: true,
        },
        {
            effect: "video",
            mode: "motion",
            isArtworkShown: false,
            printRequestOpen: false,
            active: false,
        },
        {
            effect: "video",
            mode: "motion",
            isArtworkShown: true,
            printRequestOpen: true,
            active: false,
        },
        {
            effect: "video",
            mode: "still",
            isArtworkShown: true,
            printRequestOpen: false,
            active: false,
        },
        {
            effect: "depth",
            mode: "depth",
            isArtworkShown: true,
            printRequestOpen: false,
            active: true,
        },
        {
            effect: "depth",
            mode: "still",
            isArtworkShown: true,
            printRequestOpen: false,
            active: false,
        },
        {
            effect: "depth",
            mode: "depth",
            isArtworkShown: true,
            printRequestOpen: true,
            active: false,
        },
    ] as const)(
        "sets the $effect active to $active in $mode mode (artwork shown: $isArtworkShown, print request open: $printRequestOpen)",
        ({ active, effect, mode, isArtworkShown, printRequestOpen }) => {
            useStore.setState({ printRequestOpen });
            renderArtwork(effect === "video" ? video : withParallax, {
                isArtworkShown,
                mode,
            });

            const element =
                effect === "video"
                    ? screen.getByLabelText(video.title)
                    : screen.getByTestId("parallax");

            expect(element).toHaveAttribute("data-active", String(active));
        },
    );
});
