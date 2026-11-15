import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { ROUTES } from "@/configs/routes";
import { DirectoryColumns } from "@/features/leaders/components/directory-columns";
import { ProfileView } from "@/features/leaders/components/profile-view";
import { leadersData } from "@/features/leaders/data/leaders-data.server";
import { parseCountryParam } from "@/features/leaders/utils/leaders.utils";
import { buildAlternates, localizedUrl, serializeJsonLd, toSupportedLocale } from "@/lib/seo";
import { buildCountryNames } from "@/lib/travel/country-names.server";
import { getPrimaryPosition } from "@/lib/travel/officials.utils";
import { summarizeTravel } from "@/lib/travel/travel-summary.utils";

interface ProfilePageProps {
    params: Promise<{ country: string; officialId: string }>;
}

/** Next.js hands over route params already decoded, so `officialId` is used as is. */
const loadProfile = async ({ country, officialId }: { country: string; officialId: string }) => {
    const code = parseCountryParam(country);
    return code ? await leadersData.getOfficialProfile(code, officialId) : null;
};

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
    const profile = await loadProfile(await params);
    if (!profile) {
        return {};
    }
    const [t, locale] = await Promise.all([getTranslations("Leaders.meta"), getLocale()]);
    const { official, records } = profile;
    const country = buildCountryNames(locale)[official.countryCode] ?? profile.country.name;
    const { tripCount } = summarizeTravel(records);
    const description = t("profileDescription", {
        count: tripCount,
        countLabel: String(tripCount),
        country,
        title: getPrimaryPosition(official).title,
    });
    const alternates = buildAlternates(
        ROUTES.leadersProfile(official.countryCode, official.id),
        locale
    );
    return {
        alternates,
        description,
        openGraph: {
            description,
            images: official.photoUrl ? [official.photoUrl] : undefined,
            title: official.fullName,
            type: "profile",
            url: alternates.canonical,
        },
        title: t("profileTitle", { name: official.fullName }),
    };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
    const profile = await loadProfile(await params);
    if (!profile) {
        notFound();
    }
    const [context, locale] = await Promise.all([leadersData.getContext(), getLocale()]);
    const { official } = profile;
    const position = getPrimaryPosition(official);
    // schema.org Person, so search results can show who the profile is about.
    const personJsonLd = {
        "@context": "https://schema.org",
        "@type": "Person",
        description: official.summary || undefined,
        image: official.photoUrl ?? undefined,
        jobTitle: position.title,
        name: official.fullName,
        sameAs: official.wikidataId
            ? [`https://www.wikidata.org/wiki/${official.wikidataId}`]
            : undefined,
        url: localizedUrl(
            ROUTES.leadersProfile(official.countryCode, official.id),
            toSupportedLocale(locale)
        ),
    };

    return (
        <DirectoryColumns>
            <script
                // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be inline; serializeJsonLd escapes it.
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd) }}
                type="application/ld+json"
            />
            <ProfileView context={context} profile={profile} />
        </DirectoryColumns>
    );
}
