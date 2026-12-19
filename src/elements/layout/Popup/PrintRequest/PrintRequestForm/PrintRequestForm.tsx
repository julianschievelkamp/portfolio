import { useState } from "react";

import type { ArtworkData, PrintData } from "data/artworkData";
import Text from "elements/components/Text/Text";
import { colors } from "styles/variables";

import {
    Field,
    FieldLabel,
    Fields,
    Heading,
    Input,
    Optional,
    StyledPrintRequestForm,
    SubmitButton,
    Subline,
    TextArea,
} from "./PrintRequestForm.styles";
import SizeOptions from "./SizeOptions/SizeOptions";

interface PrintRequestFormProps {
    artwork: ArtworkData;
    print: PrintData;
    titleId: string;
}

const PrintRequestForm = ({
    artwork,
    print,
    titleId,
}: PrintRequestFormProps) => {
    const [sizeIndex, setSizeIndex] = useState<number | null>(null);

    return (
        // Sending is connected to the form service in the next step
        <StyledPrintRequestForm onSubmit={(e) => e.preventDefault()}>
            <header>
                <Heading id={titleId}>Request a print</Heading>
                <Subline color={colors.secondary} fontSize="0.875rem">
                    {artwork.title}, {artwork.year}
                </Subline>
                <Text
                    color={colors.secondary}
                    fontSize="0.875rem"
                    margin="0.5rem 0 0"
                >
                    Choose a size and I&apos;ll get back to you with
                    availability and shipping costs. No payment yet.
                </Text>
            </header>

            <SizeOptions
                selectedIndex={sizeIndex}
                sizes={print.sizes}
                onSelect={setSizeIndex}
            />

            <Fields>
                <Field>
                    <FieldLabel>Name</FieldLabel>
                    <Input
                        autoComplete="name"
                        name="name"
                        required
                        type="text"
                    />
                </Field>
                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input
                        autoComplete="email"
                        name="email"
                        required
                        type="email"
                    />
                </Field>
            </Fields>

            <Field>
                <FieldLabel>
                    Message <Optional>(optional)</Optional>
                </FieldLabel>
                <TextArea
                    name="message"
                    placeholder="Framing, delivery country, questions…"
                    rows={3}
                />
            </Field>

            <Text color={colors.secondary} fontSize="0.75rem">
                Your details are only used to answer this request.
            </Text>

            <SubmitButton type="submit">Send request</SubmitButton>
        </StyledPrintRequestForm>
    );
};

export default PrintRequestForm;
