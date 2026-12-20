import { useState } from "react";

import type { ArtworkData, PrintData } from "data/artworkData";
import { pages } from "data/navigationData";
import { contactEmail } from "data/siteData";
import Link from "elements/components/Link/Link";
import Text from "elements/components/Text/Text";
import { useRequestForm } from "hooks/useRequestForm/useRequestForm";
import { colors } from "styles/variables";
import { formatPrice } from "utils/printPrice/printPrice";
import {
    getMailtoHref,
    getPrintRequestSubject,
} from "utils/printRequest/printRequest";

import {
    Field,
    FieldLabel,
    Fields,
    Honeypot,
    Input,
    MobileOnly,
    StyledRequestForm,
    SubmitButton,
    TextArea,
} from "./RequestForm.styles";
import SuccessText from "./SuccessText/SuccessText";
import SizeOptions from "./SizeOptions/SizeOptions";
import Headline from "elements/components/Headline/Headline";

interface RequestFormProps {
    artwork: ArtworkData;
    print: PrintData;
    titleId: string;
}

// Field names follow the form service: fi-<block type>-<name>
const RequestForm = ({ artwork, print, titleId }: RequestFormProps) => {
    const [sizeIndex, setSizeIndex] = useState<number | null>(null);
    const { status, submit } = useRequestForm();

    const size = sizeIndex === null ? null : print.sizes[sizeIndex];
    const isSending = status === "sending";

    return (
        <StyledRequestForm aria-busy={isSending} onSubmit={submit}>
            <header>
                <Headline id={titleId} margin="0 2rem 1rem 0" type="h2">
                    Request a print
                </Headline>

                {status !== "success" && (
                    <Text color={colors.secondary} fontSize="0.875rem">
                        Choose a size and I'll get back to you with availability
                        and shipping costs. No payment yet.
                    </Text>
                )}
            </header>

            {status === "success" ? (
                <SuccessText />
            ) : (
                <>
                    <input
                        name="fi-text-artwork"
                        type="hidden"
                        value={`${artwork.title}, ${artwork.year}`}
                    />
                    <input
                        name="fi-text-price"
                        type="hidden"
                        value={size ? formatPrice(size.price) : ""}
                    />

                    <SizeOptions
                        name="fi-radio-size"
                        selectedIndex={sizeIndex}
                        sizes={print.sizes}
                        onSelect={setSizeIndex}
                    />

                    <Fields>
                        <Field>
                            <FieldLabel>Name</FieldLabel>
                            <Input
                                autoComplete="name"
                                name="fi-sender-fullName"
                                required
                                type="text"
                            />
                        </Field>
                        <Field>
                            <FieldLabel>Email</FieldLabel>
                            <Input
                                autoComplete="email"
                                name="fi-sender-email"
                                required
                                type="email"
                            />
                        </Field>
                    </Fields>

                    <Field>
                        <FieldLabel>
                            Message <span>(optional)</span>
                        </FieldLabel>
                        <TextArea
                            name="fi-text-message"
                            placeholder="Framing, delivery country, questions…"
                            rows={3}
                        />
                    </Field>

                    {/* Spam trap: hidden from people, filled in by bots */}
                    <Honeypot aria-hidden="true">
                        <label>
                            Leave this field empty
                            <input
                                autoComplete="off"
                                name="_gotcha"
                                tabIndex={-1}
                                type="text"
                            />
                        </label>
                    </Honeypot>

                    <Text color={colors.secondary} fontSize="0.75rem">
                        Your details are only used to answer this request. See
                        the{" "}
                        <Link href={pages.privacy.path} target="_blank">
                            privacy policy
                        </Link>
                        .
                    </Text>

                    {/* aria-disabled keeps the focus on the button while sending */}
                    <SubmitButton aria-disabled={isSending} type="submit">
                        <Text bold color="white">
                            {isSending ? "Sending…" : "Send request"}
                        </Text>
                    </SubmitButton>

                    {status === "error" && (
                        <Text role="alert" fontSize="0.875rem">
                            Your request could not be sent. Please try again or
                            write to me at{" "}
                            <Link
                                href={getMailtoHref(
                                    contactEmail,
                                    getPrintRequestSubject(artwork, size),
                                )}
                            >
                                {contactEmail}
                            </Link>
                            .
                        </Text>
                    )}

                    <MobileOnly fontSize="0.875rem" textAlign="center">
                        <Link href={pages.prints.path} target="_blank">
                            Paper, framing & shipping
                        </Link>
                    </MobileOnly>
                </>
            )}
        </StyledRequestForm>
    );
};

export default RequestForm;
