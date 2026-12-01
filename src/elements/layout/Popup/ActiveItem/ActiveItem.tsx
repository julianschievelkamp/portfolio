import Parallax from "elements/components/Parallax/Parallax";
import Image from "elements/components/Image/Image";
import Video from "elements/components/Video/Video";
import { useActiveMode } from "hooks/useActiveMode";
import { useArtworkLoad } from "hooks/useArtworkLoad";
import { usePinchZoom } from "hooks/usePinchZoom/usePinchZoom";
import { useStore } from "hooks/useStore";

import { Artwork, Figure, StyledActiveItem } from "./ActiveItem.styles";
import Caption from "./Caption/Caption";
import ClickAreas from "./ClickAreas/ClickAreas";

const ActiveItem = () => {
    const popupOpen = useStore((state) => state.popupOpen);
    const isMuted = useStore((state) => state.isMuted);

    const pinchZoomRef = usePinchZoom<HTMLDivElement>();

    const { isItemRevealed, loadedItem, setLoadedImage } = useArtworkLoad();
    const activeMode = useActiveMode(loadedItem);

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
                            isActive={popupOpen && activeMode === "depth"}
                        />
                    )}

                    {loadedItem.video && (
                        <Video
                            key={loadedItem.video.src}
                            ariaLabel={loadedItem.title}
                            audioSrc={loadedItem.video.audioSrc}
                            isActive={popupOpen && activeMode === "motion"}
                            isMuted={isMuted}
                            src={loadedItem.video.src}
                        />
                    )}
                </Artwork>

                <Caption loadedItem={loadedItem} />
            </Figure>
        </StyledActiveItem>
    );
};

export default ActiveItem;
