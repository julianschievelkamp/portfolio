import { styled } from "styled-components";

import Link from "elements/components/Link/Link";
import { colors, transition, visuallyHidden } from "styles/variables";

export const PortfolioFigure = styled.figure`
    overflow: clip;
    position: relative;
    margin: 0;

    --fader-color: ${colors.background};
`;

// The image is deliberately not inside the link so reader modes keep it.
export const PortfolioLink = styled(Link)`
    position: absolute;
    inset: 0;
    height: 100%;
    width: 100%;

    + img {
        transition: transform ${transition.default};
    }

    &:hover + img,
    &:focus-visible + img {
        transform: scale(1.05);
    }
`;

export const PortfolioCaption = styled.figcaption`
    ${visuallyHidden}
`;
