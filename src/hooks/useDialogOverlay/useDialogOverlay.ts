import { type RefObject, useEffect, useRef } from "react";

import { TRANSITION_DEFAULT } from "styles/variables";

// Opens a dialog as modal and fades it in and out via the given attribute
export const useDialogOverlay = (
    dialogRef: RefObject<HTMLDialogElement | null>,
    isOpen: boolean,
    visibleAttribute: string,
) => {
    const closedViaEscape = useRef(false);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        // Fired by ESC on this dialog only, unlike a keydown on the document.
        // Stays registered while closed: the component's onCancel closes the
        // dialog first, so a listener tied to isOpen would be gone already
        const onCancel = () => {
            closedViaEscape.current = true;
        };

        dialog.addEventListener("cancel", onCancel);

        return () => dialog.removeEventListener("cancel", onCancel);
    }, [dialogRef]);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (isOpen) {
            // Also when reopened during the fade-out
            closedViaEscape.current = false;

            if (!dialog.open) {
                dialog.showModal();

                // Focus the dialog instead of a button so no focus ring distracts
                // and screen readers announce its name first
                dialog.focus({ preventScroll: true });
            }

            // One frame of delay so the initial values are rendered
            const frame = requestAnimationFrame(() => {
                dialog.setAttribute(visibleAttribute, "true");
            });

            return () => cancelAnimationFrame(frame);
        }

        dialog.removeAttribute(visibleAttribute);

        const timeout = setTimeout(() => {
            if (!dialog.open) return;

            dialog.close();

            // close() restores focus to a trigger button (Safari picks the last one);
            // keep that only for keyboard users who closed via ESC
            if (!closedViaEscape.current) {
                const active = document.activeElement;

                if (active instanceof HTMLElement) active.blur();
            }
        }, TRANSITION_DEFAULT);

        return () => clearTimeout(timeout);
    }, [isOpen, dialogRef, visibleAttribute]);
};
