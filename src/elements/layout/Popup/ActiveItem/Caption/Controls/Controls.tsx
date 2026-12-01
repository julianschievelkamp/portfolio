import Icon from "elements/components/Icon/Icon";
import Text from "elements/components/Text/Text";

import { ModeButton, MuteButton, StyledControls } from "./Controls.styles";
import { unlockAudio } from "hooks/useGaplessAudio/useGaplessAudio";
import { useActiveMode } from "hooks/useActiveMode";
import { type ArtworkMode, artworkModes, useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import { colors } from "styles/variables";
import { isModeSupported } from "utils/artworkMode/artworkMode";
import { PortfolioItem } from "data/portfolioData";

interface ControlsProps {
    loadedItem: PortfolioItem;
}

const Controls = ({ loadedItem }: ControlsProps) => {
    const activeMode = useActiveMode(loadedItem);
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

                if (!isModeSupported(loadedItem, mode)) return null;

                return (
                    <ModeButton
                        key={mode}
                        aria-pressed={isActive}
                        onClick={() => selectMode(mode)}
                    >
                        <Text
                            bold={isActive}
                            color={isActive ? "black" : colors.secondary}
                            underline={isActive}
                            whiteSpace="nowrap"
                        >
                            {mode}
                        </Text>
                    </ModeButton>
                );
            })}

            {activeMode === "motion" && (
                <MuteButton
                    aria-label={`${isMuted ? "Unmute" : "Mute"} ${loadedItem.title}`}
                    onClick={toggleMute}
                >
                    <Icon
                        color="black"
                        name={isMuted ? "volumeOff" : "volumeUp"}
                        size="1.25rem"
                    />
                </MuteButton>
            )}
        </StyledControls>
    );
};

export default Controls;
