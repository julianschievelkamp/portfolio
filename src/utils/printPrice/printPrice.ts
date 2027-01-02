import type { PrintData, PrintSize } from "data/artworkData/artworkData";

const priceFormat = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
});

// Lowest price of all available sizes, used for "print from €…"
export const getStartingPrice = (print: PrintData): number | null =>
    print.sizes.length > 0
        ? Math.min(...print.sizes.map(({ price }) => price))
        : null;

// Whole euros without decimals, e.g. "€1,250"
export const formatPrice = (price: number) => priceFormat.format(price);

// Width before height, e.g. "30 × 40 cm"
export const formatSize = ({ width, height }: PrintSize) =>
    `${width} × ${height} cm`;
