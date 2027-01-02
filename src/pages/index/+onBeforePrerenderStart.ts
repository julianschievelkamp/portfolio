import { artworkData } from "data/artworkData/artworkData";
import { getArtworkPath } from "utils/artworkPath/artworkPath";

export function onBeforePrerenderStart() {
    return ["/", ...artworkData.map(({ slug }) => getArtworkPath(slug))];
}
