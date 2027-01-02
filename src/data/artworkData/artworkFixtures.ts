import type {
    ArtworkData,
    artworkTypes as ArtworkTypesSource,
} from "data/artworkData/artworkData";

// Tests mock "data/artworkData/artworkData" with this module, so it mirrors its exports
export const artworkTypes: typeof ArtworkTypesSource = {
    analog: "analog photograph",
    digital: "digital photograph",
    render: "rendered graphic",
};

export const artworkData: ArtworkData[] = [
    {
        alt: "Black and white street scene with a cyclist crossing a bridge.",
        aspectRatio: "3/2",
        image: {
            src: "first.jpg",
            srcSet: "first-300.jpg 300w, first-600.jpg 600w",
        },
        slug: "first-photo",
        title: "First Photo",
        type: "analog",
        year: "2020",
    },
    {
        alt: "Abstract digital artwork of colorful swirling shapes.",
        aspectRatio: "1/1",
        image: {
            src: "second.jpg",
            srcSet: "second-300.jpg 300w",
        },
        slug: "second-artwork",
        title: "Second Artwork",
        type: "render",
        video: { src: "second.mp4", audioSrc: "second.ogg" },
        year: "2021",
    },
    {
        alt: "Portrait of a person in profile against a plain wall.",
        aspectRatio: "2/3",
        parallax: { kind: "single", depthMap: "third-depth.png" },
        print: {
            preview: "third-preview.jpg",
            sizes: [
                { width: 30, height: 45, price: 180, edition: 15 },
                { width: 40, height: 60, price: 300, edition: 10 },
            ],
        },
        image: {
            src: "third.jpg",
            srcSet: "third-300.jpg 300w",
        },
        slug: "third-photo",
        title: "Third Photo",
        type: "digital",
        year: "2022",
    },
];
