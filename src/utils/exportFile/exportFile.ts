// MP4 formats in order of preference: H.264 High Profile first, which Instagram processes best
const VIDEO_MIME_TYPES = [
    "video/mp4;codecs=avc1.640028",
    "video/mp4;codecs=avc1",
    "video/mp4",
];

// File name from an artwork title, e.g. "DNA (XY) I" becomes "dna-xy-i"
export const toFileName = (title: string, extension: string) => {
    const name = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    return `${name || "artwork"}.${extension}`;
};

// First MP4 format the browser can record, or null if it can record none
export const pickVideoMimeType = (isTypeSupported: (type: string) => boolean) =>
    VIDEO_MIME_TYPES.find((type) => isTypeSupported(type)) ?? null;

// Saves the file via a temporary link, the usual way without a server
export const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.click();

    // The download has started once click() returns, the URL is no longer needed
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
};
