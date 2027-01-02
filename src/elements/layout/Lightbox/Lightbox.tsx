import { useRef, useState } from "react";
import { usePageContext } from "vike-react/usePageContext";

import Icon from "elements/components/Icon/Icon";
import { useArtworkSwap } from "hooks/useArtworkSwap/useArtworkSwap";
import { useDialogOverlay } from "hooks/useDialogOverlay/useDialogOverlay";
import { useStore } from "hooks/useStore";
import { LIGHTBOX_VISIBLE_ATTRIBUTE } from "styles/global";
import { getRouteArtwork } from "utils/routeArtwork/routeArtwork";

import Artwork from "./Artwork/Artwork";
import {
    Background,
    CloseArea,
    CloseButton,
    StyledLightbox,
} from "./Lightbox.styles";
import Slider from "./Slider/Slider";

const Lightbox = () => {
    const setLightboxOpen = useStore((state) => state.setLightboxOpen);
    const lightboxOpen = useStore((state) => state.lightboxOpen);

    const [hasBeenOpened, setHasBeenOpened] = useState(lightboxOpen);

    if (lightboxOpen && !hasBeenOpened) {
        setHasBeenOpened(true);
    }

    // A direct link covers the portfolio already in the static HTML and shows the
    // lightbox without a transition. From the first closing on, it fades as usual.
    const { urlPathname } = usePageContext();
    const [isDirectLink, setIsDirectLink] = useState(
        () => !!getRouteArtwork(urlPathname),
    );

    if (isDirectLink && hasBeenOpened && !lightboxOpen) {
        setIsDirectLink(false);
    }

    const lightboxRef = useRef<HTMLDialogElement>(null);

    useDialogOverlay(lightboxRef, lightboxOpen, LIGHTBOX_VISIBLE_ATTRIBUTE);
    useArtworkSwap(lightboxRef);

    const close = () => setLightboxOpen(false);

    return (
        <>
            <Background $isDirectLink={isDirectLink} />

            <StyledLightbox
                ref={lightboxRef}
                $isDirectLink={isDirectLink}
                aria-label="View artwork"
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

                <CloseButton aria-label="Close artwork" onClick={close}>
                    <Icon name="close" size="1.5rem" padding="0.75rem" />
                </CloseButton>

                <Artwork />

                {hasBeenOpened && <Slider />}
            </StyledLightbox>
        </>
    );
};

export default Lightbox;
