import { useEffect, useRef } from "react";

import { StyledPrintRequestSuccess } from "./PrintRequestSuccess.styles";

// Replaces the form fields after sending and takes the focus, so it is read out
const PrintRequestSuccess = () => {
    const messageRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        messageRef.current?.focus({ preventScroll: true });
    }, []);

    return (
        <StyledPrintRequestSuccess ref={messageRef} role="status" tabIndex={-1}>
            Thank you – I&apos;ll get back to you within a few days.
        </StyledPrintRequestSuccess>
    );
};

export default PrintRequestSuccess;
