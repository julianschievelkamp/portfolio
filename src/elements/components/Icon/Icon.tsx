import { StyledIcon } from "./Icon.styles";
import { icons } from "./icons";

interface IconProps {
    className?: string;
    color?: string;
    name: keyof typeof icons;
    padding?: string;
    size?: string;
}

const Icon = ({
    color,
    className,
    name,
    padding,
    size = "1rem",
}: IconProps) => {
    const SvgIcon = icons[name];

    return (
        <StyledIcon
            $color={color}
            className={className}
            $padding={padding}
            $size={size}
        >
            <SvgIcon aria-hidden="true" />
        </StyledIcon>
    );
};

export default Icon;
