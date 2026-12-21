import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData";
import { artworkData } from "data/artworkFixtures";
import type { ArtworkMode } from "hooks/useStore";
import { useArtworkLoad } from "hooks/useArtworkLoad/useArtworkLoad";
import { useArtworkMode } from "hooks/useArtworkMode/useArtworkMode";
import { useStore } from "hooks/useStore";

import ActiveArtwork from "./ActiveArtwork";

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
    { isArtworkRevealed = true, mode = "still" as ArtworkMode } = {},
) => {
    vi.mocked(useArtworkLoad).mockReturnValue({
        loadedArtwork,
        isArtworkRevealed,
        setLoadedImage,
    });
    vi.mocked(useArtworkMode).mockReturnValue(mode);

    return render(<ActiveArtwork />);
};

const getInnerWrapper = (container: HTMLElement) =>
    container.firstElementChild?.firstElementChild as HTMLElement;

describe("ActiveArtwork", () => {
    beforeEach(() => {
        setLoadedImage.mockClear();
        useStore.setState({
            popupOpen: true,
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

    it("is invisible until the artwork is revealed", () => {
        const { container } = renderArtwork(photo, {
            isArtworkRevealed: false,
        });

        expect(getInnerWrapper(container)).toHaveStyle({ opacity: "0" });
        expect(getInnerWrapper(container)).not.toBeVisible();
    });

    it("is visible once the artwork is revealed", () => {
        const { container } = renderArtwork(photo);

        expect(getInnerWrapper(container)).toHaveStyle({ opacity: "1" });
        expect(getInnerWrapper(container)).toBeVisible();
    });

    it.each(["load", "error"] as const)(
        "reports the image as loaded on the %s event",
        (event) => {
            renderArtwork(photo);

            fireEvent[event](screen.getByAltText(photo.alt));

            expect(setLoadedImage).toHaveBeenCalledWith(photo.image.src);
        },
    );

    it("activates the video only in motion mode while the popup is open", () => {
        const { unmount } = renderArtwork(video, { mode: "motion" });
        expect(screen.getByLabelText(video.title)).toHaveAttribute(
            "data-active",
            "true",
        );
        unmount();

        useStore.setState({ popupOpen: false });
        renderArtwork(video, { mode: "motion" });
        expect(screen.getByLabelText(video.title)).toHaveAttribute(
            "data-active",
            "false",
        );
    });

    it("deactivates the video while the print request is open", () => {
        useStore.setState({ printRequestOpen: true });
        renderArtwork(video, { mode: "motion" });

        expect(screen.getByLabelText(video.title)).toHaveAttribute(
            "data-active",
            "false",
        );
    });

    it("keeps the video inactive in other modes", () => {
        renderArtwork(video, { mode: "still" });

        expect(screen.getByLabelText(video.title)).toHaveAttribute(
            "data-active",
            "false",
        );
    });

    it("activates the depth effect only in depth mode while the popup is open", () => {
        const { unmount } = renderArtwork(withParallax, { mode: "depth" });
        expect(screen.getByTestId("parallax")).toHaveAttribute(
            "data-active",
            "true",
        );
        unmount();

        renderArtwork(withParallax, { mode: "still" });
        expect(screen.getByTestId("parallax")).toHaveAttribute(
            "data-active",
            "false",
        );
    });

    it("deactivates the depth effect while the print request is open", () => {
        useStore.setState({ printRequestOpen: true });
        renderArtwork(withParallax, { mode: "depth" });

        expect(screen.getByTestId("parallax")).toHaveAttribute(
            "data-active",
            "false",
        );
    });
});
