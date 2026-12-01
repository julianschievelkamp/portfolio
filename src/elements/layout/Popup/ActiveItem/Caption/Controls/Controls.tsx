import Icon from "elements/components/Icon/Icon";
import Text from "elements/components/Text/Text";

import { ControlButton, MuteButton, StyledControls } from "./Controls.styles";
import { unlockAudio } from "hooks/useGaplessAudio/useGaplessAudio";
import { type ArtworkMode, artworkModes, useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import { colors } from "styles/variables";
import { PortfolioItem } from "data/portfolioData";

interface ControlsProps {
    loadedItem: PortfolioItem;
}

const Controls = ({ loadedItem }: ControlsProps) => {
    const activeMode = useStore((state) => state.activeMode);
    const setActiveMode = useStore((state) => state.setActiveMode);
    const isMuted = useStore((state) => state.isMuted);
    const setIsMuted = useStore((state) => state.setIsMuted);

    const { permission, requestPermission } = useTiltPermission();

    const selectMode = (mode: ArtworkMode) => {
        if (mode === "depth" && permission === "required") {
            void requestPermission();
        }

        setActiveMode(mode);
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
                const isHidden =
                    (mode === "depth" && !loadedItem.parallax) ||
                    (mode === "motion" && !loadedItem.video);

                if (isHidden) return null;

                return (
                    <ControlButton key={mode} onClick={() => selectMode(mode)}>
                        <Text
                            bold={isActive}
                            color={isActive ? "black" : colors.secondary}
                            underline={isActive}
                            whiteSpace="nowrap"
                        >
                            {mode}
                        </Text>
                    </ControlButton>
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
