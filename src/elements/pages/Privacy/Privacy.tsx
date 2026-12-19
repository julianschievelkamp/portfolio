import { contentData } from "data/contentData";
import TextPage from "elements/layout/TextPage/TextPage";

// The privacy policy is German like the legal notice, so the language is declared
const Privacy = () => <TextPage lang="de" sections={contentData.privacy} />;

export default Privacy;
