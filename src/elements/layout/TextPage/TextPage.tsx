import { type ReactNode, useId } from "react";

import Headline from "elements/components/Headline/Headline";
import List from "elements/components/List/List";
import Text from "elements/components/Text/Text";

import { StyledTextPage } from "./TextPage.styles";

interface TextPageSection {
    headline: string;
    items?: string[];
    ordered?: boolean;
    paragraphs?: ReactNode[];
}

interface TextPageProps {
    lang?: string;
    sections: TextPageSection[];
}

// Page with a comfortable reading width, made of headlined text sections
const TextPage = ({ lang, sections }: TextPageProps) => {
    const id = useId();

    return (
        <StyledTextPage lang={lang}>
            {sections.map(({ headline, items, ordered, paragraphs }, index) => {
                const headlineId = `${id}-${index}`;

                return (
                    <section key={headline} aria-labelledby={headlineId}>
                        <Headline
                            id={headlineId}
                            type="h2"
                            variant="poppins"
                            margin="0 0 1rem"
                        >
                            {headline}
                        </Headline>

                        {paragraphs?.map((paragraph, paragraphIndex) => (
                            <Text key={paragraphIndex} margin="0 0 1rem">
                                {paragraph}
                            </Text>
                        ))}

                        {items && (
                            <List
                                items={items}
                                margin="0 0 1rem"
                                ordered={ordered}
                            />
                        )}
                    </section>
                );
            })}
        </StyledTextPage>
    );
};

export default TextPage;
