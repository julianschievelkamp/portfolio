import type { PrintSize } from "data/artworkData/artworkData";
import { formatPrice, formatSize } from "utils/printPrice/printPrice";
import { colors } from "styles/variables";

import {
    Legend,
    Option,
    OptionGrid,
    OptionInfo,
    RadioInput,
    StyledSizeOptions,
} from "./SizeOptions.styles";

interface SizeOptionsProps {
    name: string;
    selectedIndex: number | null;
    sizes: PrintSize[];
    onSelect: (index: number) => void;
}

const SizeOptions = ({
    name,
    selectedIndex,
    sizes,
    onSelect,
}: SizeOptionsProps) => (
    <StyledSizeOptions>
        <Legend>Size</Legend>

        <OptionGrid>
            {sizes.map((size, index) => {
                const label = formatSize(size);
                const isSelected = selectedIndex === index;

                return (
                    <Option key={label} $isSelected={isSelected}>
                        <RadioInput
                            checked={isSelected}
                            name={name}
                            required
                            type="radio"
                            value={label}
                            onChange={() => onSelect(index)}
                        />
                        <OptionInfo $fontWeight="bold">{label}</OptionInfo>
                        <OptionInfo>{formatPrice(size.price)}</OptionInfo>
                        <OptionInfo
                            $fontSize="0.75rem"
                            $color={colors.secondary}
                        >
                            edition of {size.edition}
                        </OptionInfo>
                    </Option>
                );
            })}
        </OptionGrid>
    </StyledSizeOptions>
);

export default SizeOptions;
