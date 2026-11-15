import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { preload } from "react-dom";

import { ROUTES } from "@/configs/routes";
import { TravelExplorer } from "@/features/travel-explorer/components/travel-explorer";
import { WORLD_TOPOLOGY_URL } from "@/features/travel-explorer/constants/explorer.constants";
import { buildAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
    const [t, locale] = await Promise.all([getTranslations("Explorer.meta"), getLocale()]);
    const alternates = buildAlternates(ROUTES.HOME, locale);
    const description = t("description");
    return {
        alternates,
        description,
        openGraph: { description, title: t("title"), type: "website", url: alternates.canonical },
        // The root title skips the "| Track Your Leader" suffix: it already starts with the name.
        title: { absolute: t("title") },
    };
}

export default async function HomePage() {
    // Start downloading the map outlines with the page rather than once the map's code has run.
    preload(WORLD_TOPOLOGY_URL, { as: "fetch", crossOrigin: "anonymous" });
    const t = await getTranslations("Explorer.meta");
    return (
        <>
            {/* The map is the visual heading; this one tells search engines and screen readers. */}
            <h1 className="sr-only">{t("heading")}</h1>
            <TravelExplorer />
        </>
    );
}
