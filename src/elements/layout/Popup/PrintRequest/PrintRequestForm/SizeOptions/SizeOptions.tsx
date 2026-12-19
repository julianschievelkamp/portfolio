import { useId } from "react";

import type { PrintSize } from "data/artworkData";
import { formatPrice, formatSize } from "utils/printPrice/printPrice";

import {
    Legend,
    Option,
    OptionEdition,
    OptionGrid,
    OptionPrice,
    OptionSize,
    RadioInput,
    StyledSizeOptions,
} from "./SizeOptions.styles";

interface SizeOptionsProps {
    selectedIndex: number | null;
    sizes: PrintSize[];
    onSelect: (index: number) => void;
}

const SizeOptions = ({ selectedIndex, sizes, onSelect }: SizeOptionsProps) => {
    const groupName = useId();

    return (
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
                                name={groupName}
                                required
                                type="radio"
                                value={label}
                                onChange={() => onSelect(index)}
                            />
                            <OptionSize>{label}</OptionSize>
                            <OptionPrice>{formatPrice(size.price)}</OptionPrice>
                            <OptionEdition>
                                edition of {size.edition}
                            </OptionEdition>
                        </Option>
                    );
                })}
            </OptionGrid>
        </StyledSizeOptions>
    );
};

export default SizeOptions;
