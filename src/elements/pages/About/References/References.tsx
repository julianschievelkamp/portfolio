import { Fragment } from "react";

import { contentData } from "data/contentData";
import Headline from "elements/components/Headline/Headline";
import List from "elements/components/List/List";
import Text from "elements/components/Text/Text";

import { ListWrapper, ReferencesWrapper } from "./References.styles";

const { headline, sections } = contentData.about.references;

const References = () => (
    <section>
        <Headline type="h2">{headline}</Headline>
        <ReferencesWrapper>
            {sections.map(({ lists, title }, index) => (
                <Fragment key={index}>
                    <Text>{title}</Text>

                    <ListWrapper>
                        {lists.map((items, index) => (
                            <List
                                key={index}
                                items={items}
                                margin={
                                    index < lists.length - 1
                                        ? "0 0 1rem 0"
                                        : undefined
                                }
                            />
                        ))}
                    </ListWrapper>
                </Fragment>
            ))}
        </ReferencesWrapper>
    </section>
);

export default References;
