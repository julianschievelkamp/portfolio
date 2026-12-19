import type { CSSProperties, ReactNode } from "react";

import Text from "elements/components/Text/Text";

import { ListItem, StyledList } from "./List.styles";

interface ListProps {
    fontSize?: string;
    items: ReactNode[];
    lineHeight?: CSSProperties["lineHeight"];
    listStyleNone?: boolean;
    margin?: string;
    ordered?: boolean;
}

const List = ({
    fontSize,
    items,
    lineHeight,
    listStyleNone = false,
    margin = "0",
    ordered = false,
}: ListProps) => (
    <StyledList
        as={ordered ? "ol" : "ul"}
        $listStyleNone={listStyleNone}
        $margin={margin}
    >
        {items.map((item, index) => {
            return (
                <ListItem key={index}>
                    <Text fontSize={fontSize} lineHeight={lineHeight}>
                        {item}
                    </Text>
                </ListItem>
            );
        })}
    </StyledList>
);

export default List;
