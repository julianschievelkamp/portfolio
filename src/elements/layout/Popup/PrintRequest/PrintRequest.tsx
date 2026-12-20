import { useId, useRef } from "react";

import { type ArtworkData, artworkData } from "data/artworkData";
import Icon from "elements/components/Icon/Icon";
import { usePrintRequestOverlay } from "hooks/usePrintRequestOverlay/usePrintRequestOverlay";
import { useStore } from "hooks/useStore";
import { SCROLL_ALLOWED_ATTRIBUTE } from "styles/global";

import PrintDetails from "./PrintDetails/PrintDetails";
import { CloseButton, Panel, StyledPrintRequest } from "./PrintRequest.styles";
import PrintRequestForm from "./PrintRequestForm/PrintRequestForm";

// Rendered beside the popup dialog: nested dialogs would pass their close events up to it
const PrintRequest = () => {
    const activeIndex = useStore((state) => state.activeIndex);
    const setPrintRequestOpen = useStore((state) => state.setPrintRequestOpen);

    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    usePrintRequestOverlay(dialogRef);

    // Undefined while no artwork is active (index -1)
    const artwork: ArtworkData | undefined = artworkData[activeIndex];

    const close = () => setPrintRequestOpen(false);

    return (
        <StyledPrintRequest
            ref={dialogRef}
            aria-labelledby={titleId}
            tabIndex={-1}
            // Keeps the store in sync in case the dialog closes otherwise
            onClose={close}
            // ESC does not close immediately but via the store (with transition)
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            // A click beside the panel lands on the dialog itself
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
        >
            {artwork?.print && (
                <Panel {...{ [SCROLL_ALLOWED_ATTRIBUTE]: "" }}>
                    <PrintDetails artwork={artwork} />

                    <PrintRequestForm
                        // A new artwork starts with an empty form
                        key={activeIndex}
                        artwork={artwork}
                        print={artwork.print}
                        titleId={titleId}
                    />

                    <CloseButton
                        aria-label="Close print request"
                        onClick={close}
                    >
                        <Icon name="close" size="1.5rem" padding="0.75rem" />
                    </CloseButton>
                </Panel>
            )}
        </StyledPrintRequest>
    );
};

export default PrintRequest;
