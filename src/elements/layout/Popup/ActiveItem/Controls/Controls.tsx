import Button from "elements/components/Button/Button";
import Text from "elements/components/Text/Text";

import { StyledControls } from "./Controls.styles";
import { modes } from "hooks/useActiveItemControls";
import { colors } from "styles/variables";

interface ControlsProps {
    mode: (typeof modes)[number];
    setMode: (mode: (typeof modes)[number]) => void;
}

const Controls = ({ mode, setMode }: ControlsProps) => {
    return (
        <StyledControls>
            {modes.map((m) => (
                <Button onClick={() => setMode(m)}>
                    <Text bold color={mode === m ? colors.highlight : "white"}>
                        {m}
                    </Text>
                </Button>
            ))}
        </StyledControls>
    );
};

export default Controls;
