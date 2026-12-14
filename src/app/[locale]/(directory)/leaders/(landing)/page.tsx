import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { ROUTES } from "@/configs/routes";
import { CountryRail } from "@/features/leaders/components/country-rail";
import { DirectoryColumns } from "@/features/leaders/components/directory-columns";
import { LandingView } from "@/features/leaders/components/landing-view";
import { leadersData } from "@/features/leaders/data/leaders-data.server";
import { buildAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
    const [t, locale, overview] = await Promise.all([
        getTranslations("Leaders.meta"),
        getLocale(),
        leadersData.getOverview(),
    ]);
    const alternates = buildAlternates(ROUTES.LEADERS, locale);
    const description = t("directoryDescription", { countLabel: String(overview.countryCount) });
    const title = t("directoryTitle");
    return {
        alternates,
        description,
        openGraph: { description, title, type: "website", url: alternates.canonical },
        title,
    };
}

export default async function LeadersPage() {
    const locale = await getLocale();
    const [countries, overview, context] = await Promise.all([
        leadersData.getCountryList(locale),
        leadersData.getOverview(),
        leadersData.getContext(),
    ]);

    return (
        <DirectoryColumns
            contentFirstOnMobile
            rail={<CountryRail countries={countries} mobilePlacement="below" />}
        >
            <LandingView context={context} overview={overview} />
        </DirectoryColumns>
    );
}
