import { useRef } from "react";

import Icon from "elements/components/Icon/Icon";
import { useVideoPlayback } from "hooks/useVideoPlayback";

import { MuteButton, StyledVideo } from "./Video.styles";

interface VideoProps {
    ariaLabel: string;
    audioSrc?: string;
    isActive: boolean;
    isMuted: boolean;
    setIsMuted: (isMuted: boolean) => void;
    src: string;
}

const Video = ({
    ariaLabel,
    audioSrc,
    isActive,
    isMuted,
    setIsMuted,
    src,
}: VideoProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const { hasStarted, toggleMute, toggleVideo } = useVideoPlayback(videoRef, {
        audioSrc,
        isActive,
        isMuted,
        setIsMuted,
    });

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

            {audioSrc && (
                <MuteButton
                    aria-label={`${isMuted ? "Unmute" : "Mute"} ${ariaLabel}`}
                    $isAvailable={isActive}
                    onClick={toggleMute}
                >
                    <Icon
                        color="white"
                        name={isMuted ? "volumeOff" : "volumeUp"}
                        padding="0.75rem"
                        size="1.5rem"
                    />
                </MuteButton>
            )}
        </>
    );
};

export default Video;
