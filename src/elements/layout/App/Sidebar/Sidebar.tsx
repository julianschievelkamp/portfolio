import { memo } from "react";

import { contentData } from "data/contentData";
import type { Page } from "data/navigationData";
import Text from "elements/components/Text/Text";
import Navigation from "elements/layout/App/Sidebar/Navigation/Navigation";
import { useSidebarOverlay } from "hooks/useSidebarOverlay/useSidebarOverlay";
import { useStore } from "hooks/useStore";
import { SCROLL_ALLOWED_ATTRIBUTE } from "styles/global";
import { colors } from "styles/variables";
import { scrollToTop } from "utils/scrollToTop";

import {
    Backdrop,
    Background,
    ScrollContainer,
    SidebarTitle,
    StyledSidebar,
} from "./Sidebar.styles";

interface SidebarProps {
    page: Page;
}

const Sidebar = ({ page }: SidebarProps) => {
    const sidebarOpen = useStore((state) => state.sidebarOpen);
    const setSidebarOpen = useStore((state) => state.setSidebarOpen);

    useSidebarOverlay();

    return (
        <>
            <Backdrop
                aria-hidden="true"
                $sidebarOpen={sidebarOpen}
                onClick={() => {
                    scrollToTop();
                    setSidebarOpen(false);
                }}
            />

            <Background $sidebarOpen={sidebarOpen} />

            <StyledSidebar
                aria-label="Sidebar"
                id="sidebar"
                $sidebarOpen={sidebarOpen}
            >
                <SidebarTitle />

                <ScrollContainer {...{ [SCROLL_ALLOWED_ATTRIBUTE]: "" }}>
                    <div>
                        <Text color={colors.secondary} fontSize="0.875rem">
                            {contentData.sidebar.intro}
                        </Text>

                        <Navigation page={page} />
                    </div>

                    <footer>
                        <Text color={colors.secondary} fontSize="0.875rem">
                            {contentData.sidebar.footer}
                        </Text>
                    </footer>
                </ScrollContainer>
            </StyledSidebar>
        </>
    );
};

export default memo(Sidebar);
