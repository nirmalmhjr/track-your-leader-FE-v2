import type { MetadataRoute } from "next";

import { META_THEME_COLORS, siteConfig } from "@/lib/config";

const SITE_NAME = "Track Your Leader";

/**
 * The `manifest` function is used for Progessive Web App (PWA) metadata
 * @returns The metadata object
 */
export default function manifest(): MetadataRoute.Manifest {
    return {
        background_color: META_THEME_COLORS.dark,
        description: siteConfig.description,
        display: "standalone",
        // Only the favicon ships today; add PNG icons (192 and 512 px) here once they exist.
        icons: [{ sizes: "256x256", src: "/favicon.ico", type: "image/x-icon" }],
        name: SITE_NAME,
        short_name: SITE_NAME,
        start_url: "/",
        theme_color: META_THEME_COLORS.dark,
    };
}
