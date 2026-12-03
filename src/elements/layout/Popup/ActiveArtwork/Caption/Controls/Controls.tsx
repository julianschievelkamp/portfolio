import Icon from "elements/components/Icon/Icon";
import {
    ModeButton,
    ModeLabel,
    MuteButton,
    StyledControls,
} from "./Controls.styles";
import { unlockAudio } from "hooks/useGaplessAudio/useGaplessAudio";
import { useArtworkMode } from "hooks/useArtworkMode/useArtworkMode";
import { type ArtworkMode, artworkModes, useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import { colors } from "styles/variables";
import { isModeSupported } from "utils/artworkMode/artworkMode";
import { ArtworkData } from "data/artworkData";

interface ControlsProps {
    loadedArtwork: ArtworkData;
}

const Controls = ({ loadedArtwork }: ControlsProps) => {
    const activeMode = useArtworkMode(loadedArtwork);
    const setSelectedMode = useStore((state) => state.setSelectedMode);
    const isMuted = useStore((state) => state.isMuted);
    const setIsMuted = useStore((state) => state.setIsMuted);

    const { permission, requestPermission } = useTiltPermission();

    const selectMode = (mode: ArtworkMode) => {
        if (mode === "depth" && permission === "required") {
            void requestPermission();
        }

        setSelectedMode(mode);
    };

    const toggleMute = () => {
        // Safari only allows audio that was unlocked within the click
        if (isMuted) unlockAudio();

        setIsMuted(!isMuted);
    };

    return (
        <StyledControls>
            {artworkModes.map((mode) => {
                const isActive = activeMode === mode;

                if (!isModeSupported(loadedArtwork, mode)) return null;

                return (
                    <ModeButton
                        key={mode}
                        aria-pressed={isActive}
                        onClick={() => selectMode(mode)}
                    >
                        <Icon
                            color={isActive ? "black" : colors.secondary}
                            name={mode}
                            padding="0 0.25rem 0 0"
                            size="1rem"
                        />
                        <ModeLabel
                            $label={mode}
                            bold={isActive}
                            color={isActive ? "black" : colors.secondary}
                        >
                            {mode}
                        </ModeLabel>
                    </ModeButton>
                );
            })}

            {activeMode === "motion" && (
                <MuteButton
                    aria-label={`${isMuted ? "Unmute" : "Mute"} ${loadedArtwork.title}`}
                    onClick={toggleMute}
                >
                    <Icon
                        color={isMuted ? colors.secondary : "black"}
                        name={isMuted ? "volumeOff" : "volumeUp"}
                        size="1.25rem"
                    />
                </MuteButton>
            )}
        </StyledControls>
    );
};

export default Controls;
