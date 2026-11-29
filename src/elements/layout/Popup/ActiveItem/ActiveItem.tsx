import Parallax from "elements/components/Parallax/Parallax";
import Image from "elements/components/Image/Image";
import Video from "elements/components/Video/Video";
import { useArtworkLoad } from "hooks/useArtworkLoad";
import { usePinchZoom } from "hooks/usePinchZoom/usePinchZoom";
import { useStore } from "hooks/useStore";
import { useArtworkModes } from "hooks/useArtworkModes";

import { Artwork, Figure, StyledActiveItem } from "./ActiveItem.styles";
import Caption from "./Caption/Caption";
import ClickAreas from "./ClickAreas/ClickAreas";

const ActiveItem = () => {
    const popupOpen = useStore((state) => state.popupOpen);

    const { isItemRevealed, loadedItem, setLoadedImage } = useArtworkLoad();
    const { currentMode, setCurrentMode, isMuted, setIsMuted } =
        useArtworkModes();

    const pinchZoomRef = usePinchZoom<HTMLDivElement>();

    if (!loadedItem) return null;

    return (
        <StyledActiveItem>
            <Figure $isItemRevealed={isItemRevealed}>
                <ClickAreas />

                <Artwork ref={pinchZoomRef}>
                    <Image
                        alt={loadedItem.alt}
                        src={loadedItem.image.src}
                        onError={() => setLoadedImage(loadedItem.image.src)}
                        onLoad={() => setLoadedImage(loadedItem.image.src)}
                    />

                    {loadedItem.parallax && (
                        <Parallax
                            key={loadedItem.image.src}
                            parallax={loadedItem.parallax}
                            image={loadedItem.image.src}
                            isActive={popupOpen && currentMode === "depth"}
                        />
                    )}

                    {loadedItem.video && (
                        <Video
                            key={loadedItem.video.src}
                            ariaLabel={loadedItem.title}
                            audioSrc={loadedItem.video.audioSrc}
                            isActive={popupOpen && currentMode === "motion"}
                            isMuted={isMuted}
                            setIsMuted={setIsMuted}
                            src={loadedItem.video.src}
                        />
                    )}
                </Artwork>

                <Caption
                    loadedItem={loadedItem}
                    currentMode={currentMode}
                    setCurrentMode={setCurrentMode}
                />
            </Figure>
        </StyledActiveItem>
    );
};

export default ActiveItem;
