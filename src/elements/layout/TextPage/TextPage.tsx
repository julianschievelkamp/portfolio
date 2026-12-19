import { type ReactNode, useId } from "react";

import Text from "elements/components/Text/Text";

import { List, SectionHeadline, StyledTextPage } from "./TextPage.styles";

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
                        <SectionHeadline id={headlineId}>
                            {headline}
                        </SectionHeadline>

                        {paragraphs?.map((paragraph, paragraphIndex) => (
                            <Text key={paragraphIndex} margin="0 0 1rem 0">
                                {paragraph}
                            </Text>
                        ))}

                        {items && (
                            <List as={ordered ? "ol" : "ul"}>
                                {items.map((item) => (
                                    <li key={item}>
                                        <Text>{item}</Text>
                                    </li>
                                ))}
                            </List>
                        )}
                    </section>
                );
            })}
        </StyledTextPage>
    );
};

export default TextPage;
