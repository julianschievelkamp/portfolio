import { styled } from "styled-components";

import Text from "elements/components/Text/Text";
import { queries } from "styles/variables";

export const StyledTitle = styled(Text)`
    font-size: 1.25rem;

    @media ${queries.md} {
        font-size: 1.5rem;
    }
`;
