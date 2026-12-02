import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { useStore } from "hooks/useStore";

import ActiveArtwork from "./ActiveArtwork";

vi.mock("data/artworkData", async () => await import("data/artworkFixtures"));
vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: () => true }));

const [photo, video] = artworkData;

const getVideo = () => screen.queryByLabelText(video.title) as HTMLVideoElement;
const getInnerWrapper = (container: HTMLElement) =>
    container.firstElementChild?.firstElementChild as HTMLElement;

describe("ActiveArtwork", () => {
    beforeEach(() => {
        useStore.setState({
            activeIndex: 1,
            popupOpen: true,
            selectedMode: "still",
            isMuted: true,
        });
        let isPaused = true;
        vi.spyOn(
            HTMLMediaElement.prototype,
            "paused",
            "get",
        ).mockImplementation(() => isPaused);
        vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => {
            isPaused = false;
            // Like in the browser, play() fires the "play" and "playing" events
            act(() => {
                getVideo()?.dispatchEvent(new Event("play"));
                getVideo()?.dispatchEvent(new Event("playing"));
            });
            return Promise.resolve();
        });
        vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = true;
                // Like in the browser, pause() fires the "pause" event
                act(() => {
                    this.dispatchEvent(new Event("pause"));
                });
            },
        );
    });

    it("renders the image of the active artwork with its title as alt text", () => {
        render(<ActiveArtwork />);

        expect(screen.getByAltText(video.alt)).toHaveAttribute(
            "src",
            video.image.src,
        );
    });

    it("renders the video of an artwork with video", () => {
        render(<ActiveArtwork />);

        expect(getVideo()).toBeInTheDocument();
        expect(getVideo().querySelector("source")).toHaveAttribute(
            "src",
            video.video?.src,
        );
    });

    it("renders no video for an artwork without video", () => {
        useStore.setState({ activeIndex: 0 });
        render(<ActiveArtwork />);

        expect(screen.getByAltText(photo.alt)).toBeInTheDocument();
        expect(screen.queryByLabelText(video.title)).not.toBeInTheDocument();
    });

    it("keeps the previous image until the new one is preloaded", async () => {
        useStore.setState({ activeIndex: 0 });
        render(<ActiveArtwork />);

        act(() => useStore.setState({ activeIndex: 1 }));

        expect(screen.getByAltText(photo.alt)).toHaveAttribute(
            "src",
            photo.image.src,
        );
        expect(getVideo()).not.toBeInTheDocument();

        const newImage = await screen.findByAltText(video.alt);

        expect(newImage).toHaveAttribute("src", video.image.src);
        expect(getVideo()).toBeInTheDocument();
    });

    it("renders the depth effect only for artworks with parallax data", () => {
        useStore.setState({ activeIndex: 2 });
        const { container, rerender } = render(<ActiveArtwork />);

        expect(container.querySelector("canvas")).toBeInTheDocument();

        useStore.setState({ activeIndex: 0 });
        rerender(<ActiveArtwork />);

        return waitFor(() =>
            expect(container.querySelector("canvas")).not.toBeInTheDocument(),
        );
    });

    it("renders nothing while no artwork is selected", () => {
        useStore.setState({ activeIndex: -1 });
        const { container } = render(<ActiveArtwork />);

        expect(container).toBeEmptyDOMElement();
    });

    it("is invisible until the selected image has loaded", async () => {
        const { container } = render(<ActiveArtwork />);
        const activeArtwork = getInnerWrapper(container);
        expect(activeArtwork).toHaveStyle({ opacity: "0" });
        expect(activeArtwork).not.toBeVisible();

        fireEvent.load(screen.getByAltText(video.alt));

        await waitFor(() =>
            expect(activeArtwork).toHaveStyle({ opacity: "1" }),
        );
        expect(activeArtwork).toBeVisible();
    });

    it("fades in even if the image fails to load", async () => {
        const { container } = render(<ActiveArtwork />);
        const activeArtwork = getInnerWrapper(container);

        fireEvent.error(screen.getByAltText(video.alt));

        await waitFor(() =>
            expect(activeArtwork).toHaveStyle({ opacity: "1" }),
        );
        expect(activeArtwork).toBeVisible();
    });

    it("fades in again every time the popup is opened", async () => {
        const { container } = render(<ActiveArtwork />);
        const activeArtwork = getInnerWrapper(container);
        fireEvent.load(screen.getByAltText(video.alt));
        await waitFor(() =>
            expect(activeArtwork).toHaveStyle({ opacity: "1" }),
        );

        act(() => useStore.setState({ popupOpen: false }));
        expect(activeArtwork).toHaveStyle({ opacity: "0" });
        expect(activeArtwork).not.toBeVisible();

        // The image is already loaded, so there is no further load event
        act(() => useStore.setState({ popupOpen: true }));
        expect(activeArtwork).toHaveStyle({ opacity: "0" });
        expect(activeArtwork).not.toBeVisible();
        await waitFor(() =>
            expect(activeArtwork).toHaveStyle({ opacity: "1" }),
        );
        expect(activeArtwork).toBeVisible();
    });

    it("stays visible while navigating between artworks", async () => {
        const { container } = render(<ActiveArtwork />);
        const activeArtwork = getInnerWrapper(container);
        fireEvent.load(screen.getByAltText(video.alt));
        await waitFor(() =>
            expect(activeArtwork).toHaveStyle({ opacity: "1" }),
        );

        act(() => useStore.setState({ activeIndex: 2 }));

        expect(activeArtwork).toHaveStyle({ opacity: "1" });
        expect(screen.getByAltText(video.alt)).toBeInTheDocument();
    });

    it("starts the video automatically in motion mode and pauses it in another mode", async () => {
        render(<ActiveArtwork />);
        fireEvent.load(screen.getByAltText(video.alt));
        expect(getVideo()).toHaveStyle({ opacity: "0" });

        await userEvent.click(
            await screen.findByRole("button", { name: "motion" }),
        );
        expect(getVideo()).toHaveStyle({ opacity: "1" });
        expect(getVideo().paused).toBe(false);

        await userEvent.click(screen.getByRole("button", { name: "still" }));
        expect(getVideo()).toHaveStyle({ opacity: "0" });
        expect(getVideo().paused).toBe(true);
    });

    it("pauses the video when the popup is closed", async () => {
        render(<ActiveArtwork />);
        fireEvent.load(screen.getByAltText(video.alt));
        await userEvent.click(
            await screen.findByRole("button", { name: "motion" }),
        );
        expect(getVideo().paused).toBe(false);

        act(() => useStore.setState({ popupOpen: false }));

        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
        expect(getVideo().paused).toBe(true);
    });
});
