import { styled } from "styled-components";

export const ParallaxCanvas = styled.canvas<{ $isVisible: boolean }>`
    pointer-events: none;
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
`;
