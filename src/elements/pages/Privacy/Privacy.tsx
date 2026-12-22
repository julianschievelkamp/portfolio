import { contentData } from "data/contentData";
import TextPage from "elements/layout/TextPage/TextPage";

// English translation first, followed by the binding German version with its language declared
const Privacy = () => (
    <>
        <TextPage sections={contentData.privacy.en} />
        <TextPage lang="de" sections={contentData.privacy.de} />
    </>
);

export default Privacy;
