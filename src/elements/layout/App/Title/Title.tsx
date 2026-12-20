import { contentData } from "data/contentData";
import Link from "elements/components/Link/Link";

import { StyledTitle } from "./Title.styles";

interface TitleProps {
    className?: string;
    onClick?: () => void;
}

const Title = ({ className, onClick }: TitleProps) => (
    <StyledTitle className={className} fontFamily="playfair">
        <Link href="/" underline={false} onClick={onClick}>
            {contentData.title}
        </Link>
    </StyledTitle>
);

export default Title;
