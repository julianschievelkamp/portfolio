import vikeReactStyledComponents from "vike-react-styled-components/config";
import vikeReact from "vike-react/config";

import { siteUrl } from "../data/siteData";

export default {
    trailingSlash: true,
    prerender: true,
    extends: [vikeReact, vikeReactStyledComponents],
    image: `${siteUrl}/og-image.jpg`,
    viewport: null,
};
