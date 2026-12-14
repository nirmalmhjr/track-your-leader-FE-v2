"use client";

import { useTranslations } from "next-intl";

import { AppHeader, BRAND_CONTROL_CLASS, BrandLockup } from "@/components/shared/app-header";
import { ROUTES } from "@/configs/routes";
import { DirectorySearch } from "@/features/leaders/components/directory-search";
import { Link } from "@/i18n/navigation";
import type { CountryCode } from "@/types/geo.types";

/** Application bar for the directory pages: brand, search, the two sections and settings. */
export function SiteHeader({ countryCodes }: { countryCodes: readonly CountryCode[] }) {
    const tApp = useTranslations("Explorer.app");

    return (
        <AppHeader
            brand={
                <Link className={BRAND_CONTROL_CLASS} href={ROUTES.HOME}>
                    <BrandLockup name={tApp("name")} />
                </Link>
            }
            search={<DirectorySearch countryCodes={countryCodes} />}
        />
    );
}
