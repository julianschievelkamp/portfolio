import type { ArtworkData, PrintSize } from "data/artworkData/artworkData";
import { formatSize } from "utils/printPrice/printPrice";

export const getPrintRequestSubject = (
    artwork: Pick<ArtworkData, "title" | "year">,
    size: PrintSize | null,
) => {
    const subject = `Print request: ${artwork.title}, ${artwork.year}`;

    return size ? `${subject} – ${formatSize(size)}` : subject;
};

export const getMailtoHref = (email: string, subject: string) =>
    `mailto:${email}?subject=${encodeURIComponent(subject)}`;
