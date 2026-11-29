import { type RefObject, useEffect, useState } from "react";

import { useGaplessAudio } from "hooks/useGaplessAudio/useGaplessAudio";

interface VideoPlaybackOptions {
    audioSrc?: string;
    isActive: boolean;
    isMuted: boolean;
    setIsMuted: (isMuted: boolean) => void;
}

export const useVideoPlayback = (
    videoRef: RefObject<HTMLVideoElement | null>,
    { audioSrc, isActive, isMuted, setIsMuted }: VideoPlaybackOptions,
) => {
    const [hasStarted, setHasStarted] = useState(false);

    const { isPlaying, prepare, start, stop } = useGaplessAudio(audioSrc);

    const toggleVideo = () => {
        if (videoRef.current?.paused) {
            // Unlocks the AudioContext in the click; audio only starts on the "playing" event
            if (!isMuted) prepare();

            // If the browser rejects playback, the video simply stays paused
            videoRef.current.play().catch(() => undefined);
        } else {
            videoRef.current?.pause();
        }
    };

    const toggleMute = () => {
        // Unlocks the AudioContext in the click that unmutes
        if (isMuted) prepare();

        setIsMuted(!isMuted);
    };

    // "playing" only fires once enough data is loaded and frames are actually rendered
    // ("play" fires immediately), so the video fades in without stuttering.
    // Registered before the autoplay below so the first event is not missed.
    useEffect(() => {
        const video = videoRef.current;

        if (!video) return;

        const handlePlaying = () => setHasStarted(true);

        video.addEventListener("playing", handlePlaying);

        return () => video.removeEventListener("playing", handlePlaying);
    }, [videoRef]);

    // An active video starts automatically, an inactive one (e.g. when the popup is closed) is paused
    useEffect(() => {
        const video = videoRef.current;

        if (!video) return;

        if (isActive) {
            // The video itself is always muted, so autoplay is allowed by the browser
            video.play().catch(() => undefined);
        } else {
            video.pause();
        }
    }, [isActive, videoRef]);

    // The audio starts at the video position and then loops independently.
    useEffect(() => {
        const video = videoRef.current;

        if (!video || !audioSrc || isMuted) return;

        // The video loop triggers "playing" again, but a running audio loop stays untouched
        const startAudio = () => {
            if (!isPlaying()) {
                start(() => video.currentTime);
            }
        };

        // Unmuting while the video is already running starts the audio right away
        if (!video.paused) startAudio();

        video.addEventListener("playing", startAudio);
        video.addEventListener("pause", stop);

        return () => {
            video.removeEventListener("playing", startAudio);
            video.removeEventListener("pause", stop);
            stop();
        };
    }, [videoRef, audioSrc, isMuted, start, stop, isPlaying]);

    return { toggleVideo, toggleMute, hasStarted };
};
