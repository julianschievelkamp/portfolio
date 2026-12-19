import { styled } from "styled-components";

export const StyledList = styled.ul<{
    $listStyleNone: boolean;
    $margin: string;
}>`
    padding-left: ${({ $listStyleNone }) => ($listStyleNone ? "0" : "2rem")};
    margin: ${({ $margin }) => $margin};
    list-style-type: ${({ $listStyleNone }) =>
        $listStyleNone ? "none" : undefined};
`;

export const ListItem = styled.li`
    line-height: 1.5;
`;
