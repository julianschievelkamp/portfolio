export const siteUrl = "https://www.julianschievelkamp.com";
export const siteName = "Julian Schievelkamp";
export const defaultShareImage = `${siteUrl}/og-image.jpg`;
export const contactEmail = "mail@julianschievelkamp.com";
// Forminit form in public mode: no API key required
export const printRequestEndpoint = "https://forminit.com/f/7dpuz111ldl";

export type Page = {
    description: string;
    name: string;
    path: string;
    title: string;
};

export const pages = {
    portfolio: {
        description:
            "Fine art photography and digital artworks by Julian Schievelkamp, a visual artist from Cologne combining classic photography and CGI.",
        name: "Portfolio",
        path: "/",
        title: "Julian Schievelkamp – Fine Art Photographer & Visual Artist",
    },
    about: {
        description:
            "Visual artist and fine art photographer from Cologne (b. 1994). Winner of Prix de la Photographie Paris 2017 and Fine Art Photographer of the Year 2019.",
        name: "About",
        path: "/about/",
        title: "About – Julian Schievelkamp",
    },
    prints: {
        description:
            "Limited fine art prints by Julian Schievelkamp, signed and numbered: editions, sizes, paper, shipping and how to request a print.",
        name: "Prints",
        path: "/prints/",
        title: "Fine Art Prints – Julian Schievelkamp",
    },
    privacy: {
        description: "Privacy policy of the website of Julian Schievelkamp.",
        name: "Privacy",
        path: "/privacy/",
        title: "Privacy – Julian Schievelkamp",
    },
    impressum: {
        description: "Legal notice and contact details of Julian Schievelkamp.",
        name: "Impressum",
        path: "/impressum/",
        title: "Impressum – Julian Schievelkamp",
    },
} satisfies Record<string, Page>;

// Listed in their own navigation section instead of under work, in this order
export const legalPages: Page[] = [pages.privacy, pages.impressum];
