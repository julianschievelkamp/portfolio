import type { ArtworkData } from "data/artworkData";
import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";
import type { ExportTask } from "hooks/useParallaxExport/useParallaxExport";
import {
    getExportLayout,
    parseAspectRatio,
} from "utils/exportLayout/exportLayout";
import { colors } from "styles/variables";

import {
    ExportActions,
    ExportDetails,
    ExportProgress,
    ExportThumbnail,
    ExportTitle,
    StyledExportItem,
} from "./ExportItem.styles";

interface ExportItemProps {
    artwork: ArtworkData;
    isDisabled: boolean;
    onExport: (task: ExportTask) => void;
    // Share of the running recording of this artwork, null if none is running
    progress: number | null;
}

const getFormatLabel = (aspectRatio: string) => {
    const { width, height, artwork } = getExportLayout(
        parseAspectRatio(aspectRatio),
    );
    const hasMargins = artwork.width < width || artwork.height < height;

    return `${width} × ${height} px${hasMargins ? ", black margins" : ""}`;
};

const ExportItem = ({
    artwork,
    isDisabled,
    onExport,
    progress,
}: ExportItemProps) => (
    <StyledExportItem aria-label={artwork.title}>
        <ExportThumbnail
            alt={artwork.alt}
            decoding="async"
            src={artwork.image.src}
        />

        <ExportDetails>
            <ExportTitle>{artwork.title}</ExportTitle>
            <Text color={colors.secondary} fontSize="0.875rem">
                {getFormatLabel(artwork.aspectRatio)}
            </Text>

            {progress !== null && (
                <ExportProgress
                    aria-label={`Recording progress of ${artwork.title}`}
                    max={1}
                    value={progress}
                />
            )}

            <ExportActions>
                {artwork.parallax && (
                    <Button
                        disabled={isDisabled}
                        onClick={() => onExport("video")}
                    >
                        <Text bold toUpperCase>
                            Export video
                        </Text>
                    </Button>
                )}
                <Button disabled={isDisabled} onClick={() => onExport("still")}>
                    <Text bold toUpperCase>
                        Export still
                    </Text>
                </Button>
            </ExportActions>
        </ExportDetails>
    </StyledExportItem>
);

export default ExportItem;
