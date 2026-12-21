import { useId, useRef } from "react";

import { type ArtworkData, artworkData } from "data/artworkData";
import Icon from "elements/components/Icon/Icon";
import { useDialogOverlay } from "hooks/useDialogOverlay/useDialogOverlay";
import { useStore } from "hooks/useStore";
import {
    PRINT_REQUEST_VISIBLE_ATTRIBUTE,
    SCROLL_ALLOWED_ATTRIBUTE,
} from "styles/global";

import PrintDetails from "./PrintDetails/PrintDetails";
import {
    Backdrop,
    CloseButton,
    Panel,
    StyledPrintRequest,
} from "./PrintRequest.styles";
import RequestForm from "./RequestForm/RequestForm";

// Rendered beside the popup dialog: nested dialogs would pass their close events up to it
const PrintRequest = () => {
    const activeIndex = useStore((state) => state.activeIndex);
    const printRequestOpen = useStore((state) => state.printRequestOpen);
    const setPrintRequestOpen = useStore((state) => state.setPrintRequestOpen);

    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useDialogOverlay(
        dialogRef,
        printRequestOpen,
        PRINT_REQUEST_VISIBLE_ATTRIBUTE,
    );

    // Undefined while no artwork is active (index -1)
    const artwork: ArtworkData | undefined = artworkData[activeIndex];

    const close = () => setPrintRequestOpen(false);

    return (
        <>
            <Backdrop />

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

                        <CloseButton
                            aria-label="Close print request"
                            onClick={close}
                        >
                            <Icon
                                name="close"
                                size="1.5rem"
                                padding="0.75rem"
                            />
                        </CloseButton>

                        <RequestForm
                            key={activeIndex}
                            artwork={artwork}
                            print={artwork.print}
                            titleId={titleId}
                        />
                    </Panel>
                )}
            </StyledPrintRequest>
        </>
    );
};

export default PrintRequest;
