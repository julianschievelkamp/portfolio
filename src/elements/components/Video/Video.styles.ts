import { styled } from "styled-components";

export const StyledVideo = styled.video<{
    $isVisible: boolean;
}>`
    cursor: pointer;
    pointer-events: ${({ $isVisible }) => ($isVisible ? "auto" : "none")};
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    transition: opacity 1s;
`;
