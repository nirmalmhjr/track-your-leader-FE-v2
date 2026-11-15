import type { MetadataRoute } from "next";

import { ROUTES } from "@/configs/routes";
import { leadersData } from "@/features/leaders/data/leaders-data.server";
import { routing } from "@/i18n/routing";
import { languageUrls, localizedUrl } from "@/lib/seo";

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

interface PageSpec {
    changeFrequency: ChangeFrequency;
    href: string;
    priority: number;
}

/**
 * The `sitemap` function is used for sitemap.xml metadata used by search engines.
 * Every page is listed once per locale, each entry naming its other language versions.
 * Around 15,000 profiles × 2 locales stays under the 50,000-URL limit of one sitemap.
 * @returns The metadata object
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [countries, profiles, context] = await Promise.all([
        leadersData.getCountryList(routing.defaultLocale),
        leadersData.getProfileRefs(),
        leadersData.getContext(),
    ]);
    // The day the data last changed, not the day the sitemap was built.
    const lastModified = context.updatedOn ?? undefined;

    const pages: PageSpec[] = [
        { changeFrequency: "daily", href: ROUTES.HOME, priority: 1 },
        { changeFrequency: "daily", href: ROUTES.LEADERS, priority: 0.8 },
        ...countries.map(
            (country): PageSpec => ({
                changeFrequency: "weekly",
                href: ROUTES.leadersCountry(country.code),
                priority: 0.6,
            })
        ),
        ...profiles.map(
            (profile): PageSpec => ({
                changeFrequency: "weekly",
                href: ROUTES.leadersProfile(profile.countryCode, profile.id),
                priority: 0.5,
            })
        ),
    ];

    return pages.flatMap(({ changeFrequency, href, priority }) => {
        const languages = languageUrls(href);
        return routing.locales.map((locale) => ({
            alternates: { languages },
            changeFrequency,
            lastModified,
            priority,
            url: localizedUrl(href, locale),
        }));
    });
}
