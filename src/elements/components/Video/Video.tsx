import { useRef } from "react";

import Icon from "elements/components/Icon/Icon";
import { useVideoPlayback } from "hooks/useVideoPlayback";

import { PlayButton, StyledVideo } from "./Video.styles";

interface VideoProps {
    ariaLabel: string;
    audio?: string;
    isActive: boolean;
    src: string;
}

const Video = ({ ariaLabel, audio, isActive, src }: VideoProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const { hasStarted, isPaused, toggleVideo } = useVideoPlayback(
        videoRef,
        audio,
        isActive,
    );

    return (
        <>
            <StyledVideo
                ref={videoRef}
                aria-label={ariaLabel}
                $isVisible={isActive && hasStarted}
                loop
                muted
                playsInline
                preload="metadata"
                onClick={toggleVideo}
                onContextMenu={(e) => e.preventDefault()}
            >
                <source src={src} type="video/mp4" />
                Your browser does not support the video tag.
            </StyledVideo>

            <PlayButton
                aria-label={`${isPaused ? "Play" : "Pause"} ${ariaLabel}`}
                $isAvailable={isActive}
                $isVisible={!hasStarted}
                onClick={toggleVideo}
            >
                <Icon
                    color="white"
                    name={isPaused ? "play" : "pause"}
                    padding="0.5rem"
                    size="3rem"
                />
            </PlayButton>
        </>
    );
};

export default Video;
