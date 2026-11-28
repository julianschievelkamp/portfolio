import Parallax from "elements/components/Parallax/Parallax";
import Image from "elements/components/Image/Image";
import Video from "elements/components/Video/Video";
import { useActiveItemLoad } from "hooks/useActiveItemLoad";
import { usePinchZoom } from "hooks/usePinchZoom/usePinchZoom";
import { useStore } from "hooks/useStore";

import { Artwork, ItemFigure, StyledActiveItem } from "./ActiveItem.styles";
import Caption from "./Caption/Caption";
import ClickAreas from "./ClickAreas/ClickAreas";
import Controls from "./Controls/Controls";
import { useActiveItemControls } from "hooks/useActiveItemControls";

const ActiveItem = () => {
    const popupOpen = useStore((state) => state.popupOpen);

    const { isItemRevealed, loadedItem, setLoadedImage } = useActiveItemLoad();
    const { currentMode, setCurrentMode } = useActiveItemControls();

    const pinchZoomRef = usePinchZoom<HTMLDivElement>();

    if (!loadedItem) return null;

    return (
        <StyledActiveItem>
            <ItemFigure $isItemRevealed={isItemRevealed}>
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
                            isActive={popupOpen && currentMode === "3D"}
                        />
                    )}

                    {loadedItem.video && (
                        <Video
                            key={loadedItem.video}
                            ariaLabel={loadedItem.title}
                            audio={loadedItem.audio}
                            isActive={popupOpen && currentMode === "4D"}
                            src={loadedItem.video}
                        />
                    )}

                    <Controls
                        loadedItem={loadedItem}
                        currentMode={currentMode}
                        setCurrentMode={setCurrentMode}
                    />
                </Artwork>

                <Caption loadedItem={loadedItem} />
            </ItemFigure>
        </StyledActiveItem>
    );
};

export default ActiveItem;
