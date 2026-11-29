import Parallax from "elements/components/Parallax/Parallax";
import Image from "elements/components/Image/Image";
import Video from "elements/components/Video/Video";
import { useArtworkLoad } from "hooks/useArtworkLoad";
import { usePinchZoom } from "hooks/usePinchZoom/usePinchZoom";
import { useStore } from "hooks/useStore";
import { useArtworkModes } from "hooks/useArtworkModes";

import {
    Artwork,
    ArtworkLabel,
    ItemFigure,
    StyledActiveItem,
} from "./ActiveItem.styles";
import Caption from "./Caption/Caption";
import ClickAreas from "./ClickAreas/ClickAreas";
import Controls from "./Controls/Controls";
import { useMediaQuery } from "hooks/useMediaQuery";
import { queries } from "styles/variables";

const ActiveItem = () => {
    const popupOpen = useStore((state) => state.popupOpen);

    const isPortrait = useMediaQuery(queries.portrait);

    const { isItemRevealed, loadedItem, setLoadedImage } = useArtworkLoad();
    const { currentMode, setCurrentMode } = useArtworkModes();

    const pinchZoomRef = usePinchZoom<HTMLDivElement>();

    if (!loadedItem) return null;

    return (
        <StyledActiveItem>
            <ItemFigure $isItemRevealed={isItemRevealed}>
                {isPortrait && <Caption loadedItem={loadedItem} />}

                <ClickAreas />

                <Artwork ref={pinchZoomRef}>
                    <Image
                        alt={loadedItem.alt}
                        src={loadedItem.image}
                        onError={() => setLoadedImage(loadedItem.image)}
                        onLoad={() => setLoadedImage(loadedItem.image)}
                    />

                    {loadedItem.parallax && (
                        <Parallax
                            key={loadedItem.image}
                            parallax={loadedItem.parallax}
                            image={loadedItem.image}
                            isActive={popupOpen && currentMode === "depth"}
                        />
                    )}

                    {loadedItem.video && (
                        <Video
                            key={loadedItem.video}
                            ariaLabel={loadedItem.title}
                            audio={loadedItem.audio}
                            isActive={popupOpen && currentMode === "motion"}
                            src={loadedItem.video}
                        />
                    )}
                </Artwork>

                <ArtworkLabel>
                    {!isPortrait && <Caption loadedItem={loadedItem} />}
                    <Controls
                        loadedItem={loadedItem}
                        currentMode={currentMode}
                        setCurrentMode={setCurrentMode}
                    />
                </ArtworkLabel>
            </ItemFigure>
        </StyledActiveItem>
    );
};

export default ActiveItem;
