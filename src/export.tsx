import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import Export from "elements/pages/Export/Export";
import GlobalStyle from "styles/global";

// Entry of the local Instagram export tool (yarn export), not part of the website build
const root = document.getElementById("root");

if (root) {
    createRoot(root).render(
        <StrictMode>
            <GlobalStyle />
            <Export />
        </StrictMode>,
    );
}
