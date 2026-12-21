import { contactEmail } from "data/siteData";
import Link from "elements/components/Link/Link";
import Text from "elements/components/Text/Text";
import { getMailtoHref } from "utils/printRequest/printRequest";

interface ErrorTextProps {
    subject: string;
}

// Offers the email as fallback when the form service fails
const ErrorText = ({ subject }: ErrorTextProps) => (
    <Text role="alert" fontSize="0.875rem">
        Your request could not be sent. Please try again or write to me at{" "}
        <Link href={getMailtoHref(contactEmail, subject)}>{contactEmail}</Link>.
    </Text>
);

export default ErrorText;
