import vikeReactStyledComponents from "vike-react-styled-components/config";
import vikeReact from "vike-react/config";

import { defaultShareImage } from "../data/siteData";

export default {
    trailingSlash: true,
    prerender: true,
    extends: [vikeReact, vikeReactStyledComponents],
    image: defaultShareImage,
    viewport: null,
};
