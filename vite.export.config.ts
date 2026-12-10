import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// Local Instagram export tool (yarn export). Without the Vike plugin, so the tool is neither
// prerendered nor part of the website build.
export default defineConfig({
    plugins: [svgr()],
    resolve: {
        tsconfigPaths: true,
    },
    server: {
        open: "/export.html",
    },
});
