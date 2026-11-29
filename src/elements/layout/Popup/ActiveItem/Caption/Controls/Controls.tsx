import Text from "elements/components/Text/Text";

import { ControlButton, StyledControls } from "./Controls.styles";
import { modes } from "hooks/useArtworkModes";
import { useTiltPermission } from "hooks/useTiltPermission";
import { colors } from "styles/variables";
import { PortfolioItem } from "data/portfolioData";

interface ControlsProps {
    loadedItem: PortfolioItem;
    currentMode: (typeof modes)[number];
    setCurrentMode: (mode: (typeof modes)[number]) => void;
}

const Controls = ({
    loadedItem,
    currentMode,
    setCurrentMode,
}: ControlsProps) => {
    const { permission, requestPermission } = useTiltPermission();

    const selectMode = (mode: (typeof modes)[number]) => {
        if (mode === "depth" && permission === "required") {
            void requestPermission();
        }

        setCurrentMode(mode);
    };

    return (
        <StyledControls>
            {modes.map((mode) => {
                const isActive = currentMode === mode;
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
