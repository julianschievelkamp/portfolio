import { type FormEvent, useRef, useState } from "react";

import { printRequestEndpoint } from "data/siteData";
import { useStore } from "hooks/useStore";

export type PrintRequestStatus = "idle" | "sending" | "success" | "error";

// Sends the print request form to the form service and tracks the result
export const usePrintRequestForm = () => {
    const printRequestOpen = useStore((state) => state.printRequestOpen);
    const [status, setStatus] = useState<PrintRequestStatus>("idle");
    const [wasOpen, setWasOpen] = useState(printRequestOpen);
    const isSending = useRef(false);

    // A reopened dialog starts over, so another size can be requested after a success
    if (printRequestOpen !== wasOpen) {
        setWasOpen(printRequestOpen);
        if (printRequestOpen) setStatus("idle");
    }

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isSending.current) return;

        isSending.current = true;
        setStatus("sending");

        try {
            const response = await fetch(printRequestEndpoint, {
                method: "POST",
                headers: { Accept: "application/json" },
                body: new FormData(event.currentTarget),
            });

            setStatus(response.ok ? "success" : "error");
        } catch {
            setStatus("error");
        } finally {
            isSending.current = false;
        }
    };

    return { status, submit };
};
