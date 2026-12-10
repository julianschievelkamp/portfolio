import { styled } from "styled-components";

import { colors, queries } from "styles/variables";

export const StyledExportItem = styled.article`
    display: grid;
    grid-template-columns: 6rem 1fr;
    gap: 1rem;
    align-items: center;
    padding: 1rem 0;
    border-bottom: 1px solid ${colors.tertiary};

    @media ${queries.md} {
        grid-template-columns: 8rem 1fr;
        gap: 2rem;
    }
`;

export const ExportThumbnail = styled.img`
    width: 100%;
    height: auto;
    display: block;
    background: ${colors.placeholder};
`;

export const ExportDetails = styled.section`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
`;

export const ExportTitle = styled.h2`
    margin: 0;
    font-family: "PlayfairDisplay", sans-serif;
    font-size: 1.125rem;
    font-weight: 900;
    text-transform: uppercase;
`;

export const ExportActions = styled.footer`
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;

    button:disabled {
        cursor: default;
        opacity: 0.4;
    }
`;

export const ExportProgress = styled.progress`
    width: 100%;
    max-width: 20rem;
    accent-color: ${colors.highlight};
`;
