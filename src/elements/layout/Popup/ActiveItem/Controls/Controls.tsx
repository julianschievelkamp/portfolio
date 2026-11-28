import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";

import { StyledControls } from "./Controls.styles";
import { modes } from "hooks/useActiveItemControls";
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
        // iOS only grants the tilt sensor from a click, so 3D asks for it right here.
        // If it is denied, 3D still works and drifts on its own.
        if (mode === "3D" && permission === "required") {
            void requestPermission();
        }

        setCurrentMode(mode);
    };

    return (
        <StyledControls>
            {modes.map((mode) => {
                const isActive = currentMode === mode;
                const isDisabled =
                    (mode === "3D" && !loadedItem.parallax) ||
                    (mode === "4D" && !loadedItem.video);

                return (
                    <Button
                        key={mode}
                        disabled={isDisabled}
                        onClick={() => selectMode(mode)}
                    >
                        <Text
                            bold
                            color={isActive ? colors.highlight : "white"}
                        >
                            {mode}
                        </Text>
                    </Button>
                );
            })}
        </StyledControls>
    );
};

export default Controls;
