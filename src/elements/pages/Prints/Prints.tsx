import { contentData } from "data/contentData";
import TextPage from "elements/layout/TextPage/TextPage";

const Prints = () => (
    <>
        <TextPage sections={contentData.prints.en} />
        <TextPage lang="de" sections={contentData.prints.de} />
    </>
);

export default Prints;
