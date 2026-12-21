import Parallax from "elements/components/Parallax/Parallax";
import Image from "elements/components/Image/Image";
import Video from "elements/components/Video/Video";
import { useArtworkMode } from "hooks/useArtworkMode/useArtworkMode";
import { useArtworkLoad } from "hooks/useArtworkLoad/useArtworkLoad";
import { usePinchZoom } from "hooks/usePinchZoom/usePinchZoom";
import { useStore } from "hooks/useStore";

import { Artwork, Figure, StyledActiveArtwork } from "./ActiveArtwork.styles";
import Caption from "./Caption/Caption";
import ClickAreas from "./ClickAreas/ClickAreas";

const ActiveArtwork = () => {
    const popupOpen = useStore((state) => state.popupOpen);
    const isMuted = useStore((state) => state.isMuted);
    const printRequestOpen = useStore((state) => state.printRequestOpen);

    const pinchZoomRef = usePinchZoom<HTMLDivElement>();

    const { isArtworkRevealed, loadedArtwork, setLoadedImage } =
        useArtworkLoad();
    const activeMode = useArtworkMode(loadedArtwork);

    // The print request covers the artwork, so its effects rest meanwhile
    const isPlaying = popupOpen && !printRequestOpen;

    if (!loadedArtwork) return null;

    return (
        <StyledActiveArtwork>
            <Figure $isArtworkRevealed={isArtworkRevealed}>
                <ClickAreas />

                <Artwork ref={pinchZoomRef}>
                    <Image
                        alt={loadedArtwork.alt}
                        src={loadedArtwork.image.src}
                        onError={() => setLoadedImage(loadedArtwork.image.src)}
                        onLoad={() => setLoadedImage(loadedArtwork.image.src)}
                    />

                    {loadedArtwork.parallax && (
                        <Parallax
                            key={loadedArtwork.image.src}
                            parallax={loadedArtwork.parallax}
                            image={loadedArtwork.image.src}
                            isActive={isPlaying && activeMode === "depth"}
                        />
                    )}

                    {loadedArtwork.video && (
                        <Video
                            key={loadedArtwork.video.src}
                            ariaLabel={loadedArtwork.title}
                            audioSrc={loadedArtwork.video.audioSrc}
                            isActive={isPlaying && activeMode === "motion"}
                            isMuted={isMuted}
                            src={loadedArtwork.video.src}
                        />
                    )}
                </Artwork>

                <Caption loadedArtwork={loadedArtwork} />
            </Figure>
        </StyledActiveArtwork>
    );
};

export default ActiveArtwork;
