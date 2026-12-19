import { contentData } from "data/contentData";
import TextPage from "elements/layout/TextPage/TextPage";

// The legal notice text is German, so the language is declared
const Impressum = () => <TextPage lang="de" sections={contentData.impressum} />;

export default Impressum;
