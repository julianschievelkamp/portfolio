import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Video from "./Video";

// The icon is replaced by its name so the switch can be verified
vi.mock("elements/components/Icon/Icon", () => ({
    default: ({ name }: { name: string }) => <span data-testid={name} />,
}));

// The audio logic is tested in useGaplessAudio, here only the connection to the video matters
const audio = vi.hoisted(() => ({
    prepare: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    isPlaying: vi.fn(),
}));
vi.mock("hooks/useGaplessAudio/useGaplessAudio", () => ({
    useGaplessAudio: () => audio,
}));

interface RenderOptions {
    audioSrc?: string;
    isActive?: boolean;
    isMuted?: boolean;
    setIsMuted?: (isMuted: boolean) => void;
}

const renderVideo = ({
    audioSrc,
    isActive = true,
    isMuted = true,
    setIsMuted = vi.fn(),
}: RenderOptions = {}) => {
    const renderElement = (options: RenderOptions = {}) => (
        <Video
            ariaLabel="Showreel"
            audioSrc={audioSrc}
            isActive={isActive}
            isMuted={isMuted}
            setIsMuted={setIsMuted}
            src="/clip.mp4"
            {...options}
        />
    );

    const result = render(renderElement());

    return {
        ...result,
        rerenderWith: (options: RenderOptions) =>
            result.rerender(renderElement(options)),
    };
};

const getVideo = () => screen.getByLabelText("Showreel") as HTMLVideoElement;
const getUnmuteButton = () => screen.getByLabelText("Unmute Showreel");
const getMuteButton = () => screen.getByLabelText("Mute Showreel");

describe("Video", () => {
    beforeEach(() => {
        audio.prepare.mockReset().mockResolvedValue(null);
        audio.start.mockReset().mockResolvedValue(undefined);
        audio.stop.mockReset();
        audio.isPlaying.mockReset().mockReturnValue(false);

        // jsdom does not implement play/pause, so the playback state is simulated
        let isPaused = true;
        vi.spyOn(
            HTMLMediaElement.prototype,
            "paused",
            "get",
        ).mockImplementation(() => isPaused);
        vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = false;
                // Like in the browser, play() fires the "play" and "playing" events
                act(() => {
                    this.dispatchEvent(new Event("play"));
                    this.dispatchEvent(new Event("playing"));
                });
                return Promise.resolve();
            },
        );
        vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = true;
                // Like in the browser, pause() fires the "pause" event
                this.dispatchEvent(new Event("pause"));
            },
        );
    });

    it("renders the video with source and label", () => {
        const { container } = renderVideo();

        const video = getVideo();
        expect(video.tagName).toBe("VIDEO");
        expect(container.querySelector("source")).toHaveAttribute(
            "src",
            "/clip.mp4",
        );
        expect(container.querySelector("source")).toHaveAttribute(
            "type",
            "video/mp4",
        );
    });

    it("starts the video automatically when it is active", async () => {
        renderVideo();

        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(getVideo()).toHaveStyle({ opacity: "1" }));
    });

    it("stays hidden until the video is actually playing", () => {
        // Simulates a video that has not loaded enough data yet: only "play" fires
        vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(function (
            this: HTMLMediaElement,
        ) {
            this.dispatchEvent(new Event("play"));
            return Promise.resolve();
        });
        renderVideo();
        expect(getVideo()).toHaveStyle({ opacity: "0" });

        act(() => {
            getVideo().dispatchEvent(new Event("playing"));
        });

        expect(getVideo()).toHaveStyle({ opacity: "1" });
    });

    it("does not start the video while inactive", () => {
        renderVideo({ isActive: false });

        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });

    it("starts the video once it becomes active", () => {
        const { rerenderWith } = renderVideo({ isActive: false });

        rerenderWith({ isActive: true });

        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    });

    it("pauses and resumes the video when it is clicked", async () => {
        renderVideo();

        await userEvent.click(getVideo());
        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
        expect(getVideo().paused).toBe(true);

        await userEvent.click(getVideo());
        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
        expect(getVideo().paused).toBe(false);
    });

    it("pauses the playing video when it becomes inactive", () => {
        const { rerenderWith } = renderVideo();
        expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();

        rerenderWith({ isActive: false });

        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
    });

    it("hides the video and the mute button while inactive", () => {
        renderVideo({ audioSrc: "/clip.ogg", isActive: false });

        expect(getVideo()).toHaveStyle({ opacity: "0", pointerEvents: "none" });
        expect(getUnmuteButton()).not.toBeVisible();
    });

    it("fades the playing video out when it becomes inactive", async () => {
        const { rerenderWith } = renderVideo();
        await waitFor(() => expect(getVideo()).toHaveStyle({ opacity: "1" }));

        rerenderWith({ isActive: false });

        expect(getVideo()).toHaveStyle({ opacity: "0" });
    });

    it("prevents the context menu on the video", () => {
        renderVideo();

        const notPrevented = fireEvent.contextMenu(getVideo());

        expect(notPrevented).toBe(false);
    });

    it("renders no mute button without an audio source", () => {
        renderVideo();

        expect(
            screen.queryByLabelText("Unmute Showreel"),
        ).not.toBeInTheDocument();
    });

    it("switches icon and label of the mute button with the muted state", () => {
        const { rerenderWith } = renderVideo({ audioSrc: "/clip.ogg" });
        expect(getUnmuteButton()).toBeVisible();
        expect(screen.getByTestId("volumeOff")).toBeInTheDocument();

        rerenderWith({ isMuted: false });

        expect(getMuteButton()).toBeVisible();
        expect(screen.getByTestId("volumeUp")).toBeInTheDocument();
    });

    it("unmutes via the mute button and unlocks the audio in the click", async () => {
        const setIsMuted = vi.fn();
        renderVideo({ audioSrc: "/clip.ogg", setIsMuted });

        await userEvent.click(getUnmuteButton());

        expect(audio.prepare).toHaveBeenCalledTimes(1);
        expect(setIsMuted).toHaveBeenCalledWith(false);
    });

    it("mutes via the mute button", async () => {
        const setIsMuted = vi.fn();
        renderVideo({ audioSrc: "/clip.ogg", isMuted: false, setIsMuted });

        await userEvent.click(getMuteButton());

        expect(setIsMuted).toHaveBeenCalledWith(true);
    });

    it("does not start the audio while muted", () => {
        renderVideo({ audioSrc: "/clip.ogg" });

        fireEvent(getVideo(), new Event("playing"));

        expect(audio.start).not.toHaveBeenCalled();
    });

    it("starts the audio at the video position when unmuted during playback", () => {
        const { rerenderWith } = renderVideo({ audioSrc: "/clip.ogg" });
        getVideo().currentTime = 5;

        rerenderWith({ isMuted: false });

        expect(audio.start).toHaveBeenCalledTimes(1);
        expect(audio.start.mock.calls[0][0]()).toBe(5);
    });

    it("starts the audio together with an autoplaying video when unmuted", () => {
        renderVideo({ audioSrc: "/clip.ogg", isMuted: false });

        expect(audio.start).toHaveBeenCalled();
    });

    it("stops the audio when it is muted", () => {
        const { rerenderWith } = renderVideo({
            audioSrc: "/clip.ogg",
            isMuted: false,
        });
        audio.stop.mockClear();

        rerenderWith({ isMuted: true });

        expect(audio.stop).toHaveBeenCalledTimes(1);
    });

    it("does not restart a running audio loop when the video loops", () => {
        renderVideo({ audioSrc: "/clip.ogg", isMuted: false });
        audio.start.mockClear();
        audio.isPlaying.mockReturnValue(true);

        fireEvent(getVideo(), new Event("playing"));

        expect(audio.start).not.toHaveBeenCalled();
    });

    it("stops the audio when the video is paused", async () => {
        renderVideo({ audioSrc: "/clip.ogg", isMuted: false });
        audio.stop.mockClear();

        await userEvent.click(getVideo());

        expect(audio.stop).toHaveBeenCalledTimes(1);
    });

    it("prepares the audio when resuming an unmuted video by click", async () => {
        renderVideo({ audioSrc: "/clip.ogg", isMuted: false });
        await userEvent.click(getVideo());
        audio.prepare.mockClear();

        await userEvent.click(getVideo());

        expect(audio.prepare).toHaveBeenCalledTimes(1);
    });
});
