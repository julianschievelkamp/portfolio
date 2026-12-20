import { useRef, useState } from "react";

import Icon from "elements/components/Icon/Icon";
import { useArtworkSwap } from "hooks/useArtworkSwap/useArtworkSwap";
import { useDialogOverlay } from "hooks/useDialogOverlay/useDialogOverlay";
import { useStore } from "hooks/useStore";
import { POPUP_VISIBLE_ATTRIBUTE } from "styles/global";

import ActiveArtwork from "./ActiveArtwork/ActiveArtwork";
import PrintRequest from "./PrintRequest/PrintRequest";
import {
    Background,
    CloseArea,
    CloseButton,
    StyledPopup,
} from "./Popup.styles";
import Slider from "./Slider/Slider";

const Popup = () => {
    const setPopupOpen = useStore((state) => state.setPopupOpen);
    const popupOpen = useStore((state) => state.popupOpen);

    const [hasBeenOpened, setHasBeenOpened] = useState(popupOpen);

    if (popupOpen && !hasBeenOpened) {
        setHasBeenOpened(true);
    }

    const popupRef = useRef<HTMLDialogElement>(null);

    useDialogOverlay(popupRef, popupOpen, POPUP_VISIBLE_ATTRIBUTE);
    useArtworkSwap(popupRef);

    const close = () => setPopupOpen(false);

    return (
        <>
            <Background />

            <StyledPopup
                ref={popupRef}
                aria-label="Popup"
                tabIndex={-1}
                // Keeps the store in sync in case the dialog closes otherwise
                onClose={close}
                // ESC does not close immediately but via the store (with transition)
                onCancel={(event) => {
                    event.preventDefault();
                    close();
                }}
            >
                <CloseArea aria-hidden="true" onClick={close} />

                <CloseButton aria-label="Close popup" onClick={close}>
                    <Icon name="close" size="1.5rem" padding="0.75rem" />
                </CloseButton>

                <ActiveArtwork />

                {hasBeenOpened && <Slider />}
            </StyledPopup>

            {hasBeenOpened && <PrintRequest />}
        </>
    );
};

export default Popup;
