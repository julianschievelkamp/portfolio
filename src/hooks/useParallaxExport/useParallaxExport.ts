import { useCallback, useRef, useState } from "react";

import type { ArtworkData } from "data/artworkData/artworkData";
import { downloadBlob, toFileName } from "utils/exportFile/exportFile";
import { recordVideo, renderStill } from "utils/parallaxExport/parallaxExport";

export type ExportTask = "video" | "still";

export type ExportStatus =
    | { state: "idle" }
    | { state: "running"; title: string; task: ExportTask; progress: number }
    | { state: "done"; title: string; task: ExportTask; fileName: string }
    | { state: "failed"; title: string; task: ExportTask; message: string };

const EXTENSIONS: Record<ExportTask, string> = { video: "mp4", still: "jpg" };

// Exports one artwork at a time as video or still and downloads the file. Further
// requests are ignored while an export runs, since recordings must not overlap.
export const useParallaxExport = () => {
    const [status, setStatus] = useState<ExportStatus>({ state: "idle" });
    const isRunningRef = useRef(false);

    const startExport = useCallback(
        async (artwork: ArtworkData, task: ExportTask) => {
            if (isRunningRef.current) return;
            isRunningRef.current = true;

            const { title } = artwork;
            setStatus({ state: "running", title, task, progress: 0 });

            try {
                const blob =
                    task === "video"
                        ? await recordVideo(artwork, (progress) =>
                              setStatus({
                                  state: "running",
                                  title,
                                  task,
                                  progress,
                              }),
                          )
                        : await renderStill(artwork);
                const fileName = toFileName(
                    artwork.image.src,
                    EXTENSIONS[task],
                );

                downloadBlob(blob, fileName);
                setStatus({ state: "done", title, task, fileName });
            } catch (error) {
                setStatus({
                    state: "failed",
                    title,
                    task,
                    message:
                        error instanceof Error
                            ? error.message
                            : "The export failed.",
                });
            } finally {
                isRunningRef.current = false;
            }
        },
        [],
    );

    return { startExport, status };
};
