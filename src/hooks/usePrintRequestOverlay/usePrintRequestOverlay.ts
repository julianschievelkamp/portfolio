import { type RefObject, useEffect } from "react";

import { useStore } from "hooks/useStore";
import { PRINT_REQUEST_VISIBLE_ATTRIBUTE } from "styles/global";
import { TRANSITION_DEFAULT } from "styles/variables";

// Opens the print request dialog as modal and fades it in and out with the store
export const usePrintRequestOverlay = (
    dialogRef: RefObject<HTMLDialogElement | null>,
) => {
    const printRequestOpen = useStore((state) => state.printRequestOpen);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (printRequestOpen) {
            if (!dialog.open) {
                dialog.showModal();

                // The dialog itself gets focus so screen readers announce its name first
                dialog.focus({ preventScroll: true });
            }

            // One frame of delay so the initial values are rendered
            const frame = requestAnimationFrame(() => {
                dialog.setAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE, "true");
            });

            return () => cancelAnimationFrame(frame);
        }

        dialog.removeAttribute(PRINT_REQUEST_VISIBLE_ATTRIBUTE);

        // close() returns the focus to the print link that opened the dialog
        const timeout = setTimeout(() => {
            if (dialog.open) dialog.close();
        }, TRANSITION_DEFAULT);

        return () => clearTimeout(timeout);
    }, [printRequestOpen, dialogRef]);
};
