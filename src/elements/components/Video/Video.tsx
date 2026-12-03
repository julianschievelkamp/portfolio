import { useRef } from "react";

import { useVideoPlayback } from "hooks/useVideoPlayback/useVideoPlayback";

import { StyledVideo } from "./Video.styles";

interface VideoProps {
    ariaLabel: string;
    audioSrc: string;
    isActive: boolean;
    isMuted: boolean;
    src: string;
}

const Video = ({ ariaLabel, audioSrc, isActive, isMuted, src }: VideoProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const { hasStarted, toggleVideo } = useVideoPlayback(videoRef, {
        audioSrc,
        isActive,
        isMuted,
    });

    return (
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
    );
};

export default Video;
