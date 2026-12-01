import Text from "elements/components/Text/Text";

import { ControlButton, StyledControls } from "./Controls.styles";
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

    const { permission, requestPermission } = useTiltPermission();

    const selectMode = (mode: ArtworkMode) => {
        if (mode === "depth" && permission === "required") {
            void requestPermission();
        }

        setActiveMode(mode);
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
        </StyledControls>
    );
};

export default Controls;
