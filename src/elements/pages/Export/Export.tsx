import { artworkData } from "data/artworkData/artworkData";
import Headline from "elements/components/Headline/Headline";
import Text from "elements/components/Text/Text";
import {
    type ExportStatus as Status,
    useParallaxExport,
} from "hooks/useParallaxExport/useParallaxExport";
import { LOOP_DURATION } from "utils/parallaxExport/parallaxExport";

import { ExportList, ExportStatus, StyledExport } from "./Export.styles";
import ExportItem from "./ExportItem/ExportItem";

const getStatusMessage = (status: Status) => {
    switch (status.state) {
        case "idle":
            return "";
        case "running":
            return `Exporting the ${status.task} of ${status.title} …`;
        case "done":
            return `Saved ${status.fileName}`;
        case "failed":
            return `Export of ${status.title} failed: ${status.message}`;
    }
};

// Local tool that exports the artworks for Instagram feed posts. Not part of the website.
const Export = () => {
    const { startExport, status } = useParallaxExport();
    const isRunning = status.state === "running";

    return (
        <StyledExport>
            <Headline variant="divider">Instagram export</Headline>
            <Text margin="0 0 1rem" textAlign="center">
                Videos loop for {LOOP_DURATION / 1000} seconds and are recorded
                in real time. Keep this tab visible until the download starts.
            </Text>
            <ExportStatus role="status" textAlign="center" margin="0 0 1rem">
                {getStatusMessage(status)}
            </ExportStatus>
            <ExportList>
                {artworkData.map((artwork) => (
                    <li key={artwork.title}>
                        <ExportItem
                            artwork={artwork}
                            isDisabled={isRunning}
                            onExport={(task) => void startExport(artwork, task)}
                            progress={
                                isRunning && status.title === artwork.title
                                    ? status.progress
                                    : null
                            }
                        />
                    </li>
                ))}
            </ExportList>
        </StyledExport>
    );
};

export default Export;
