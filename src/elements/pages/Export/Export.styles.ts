import { styled } from "styled-components";
import Text from "elements/components/Text/Text";

export const StyledExport = styled.main`
    max-width: 48rem;
    margin: 0 auto;
    padding: 0 1.5rem 4rem;
`;

export const ExportStatus = styled(Text)<{ role: "status" }>`
    min-height: 1.5rem;
`;

export const ExportList = styled.ul`
    list-style: none;
    margin: 0;
    padding: 0;
`;
