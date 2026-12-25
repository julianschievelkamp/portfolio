import { memo } from "react";

import { contentData } from "data/contentData";
import { legalPages, type Page, pages } from "data/siteData";
import Text from "elements/components/Text/Text";
import { useStore } from "hooks/useStore";
import { colors } from "styles/variables";

import {
    NavElement,
    NavLink,
    NavList,
    StyledNavigation,
} from "./Navigation.styles";

const workPages = Object.values(pages).filter(
    (page) => !legalPages.includes(page),
);

interface SectionTitleProps {
    children: string;
    id: string;
    margin?: string;
}

const SectionTitle = ({
    children,
    id,
    margin = "0.5rem 0",
}: SectionTitleProps) => (
    <Text
        color={colors.secondary}
        fontSize="0.875rem"
        id={id}
        margin={margin}
        toUpperCase
    >
        {children}
    </Text>
);

interface PageListProps {
    currentPage: Page;
    labelledBy: string;
    list: Page[];
}

const PageList = ({ currentPage, labelledBy, list }: PageListProps) => {
    const setSidebarOpen = useStore((state) => state.setSidebarOpen);

    return (
        <NavList aria-labelledby={labelledBy} role="list">
            {list.map(({ name, path }) => {
                const isActive = path === currentPage.path;

                // TODO after deployment
                if (path === "/prints/") return null;

                return (
                    <NavElement key={name}>
                        <NavLink
                            aria-current={isActive ? "page" : undefined}
                            href={path}
                            $isActive={isActive}
                            tabIndex={isActive ? -1 : 0}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <Text
                                bold={isActive}
                                color={isActive ? "black" : undefined}
                            >
                                {name}
                            </Text>
                        </NavLink>
                    </NavElement>
                );
            })}
        </NavList>
    );
};

interface NavigationProps {
    page: Page;
}

const Navigation = ({ page }: NavigationProps) => (
    <StyledNavigation aria-label="Navigation">
        <SectionTitle id="navigation-work" margin="0 0 0.5rem 0">
            {contentData.sidebar.work}
        </SectionTitle>
        <PageList
            currentPage={page}
            labelledBy="navigation-work"
            list={workPages}
        />

        <SectionTitle id="navigation-legal">
            {contentData.sidebar.legal}
        </SectionTitle>
        <PageList
            currentPage={page}
            labelledBy="navigation-legal"
            list={legalPages}
        />
    </StyledNavigation>
);

export default memo(Navigation);
