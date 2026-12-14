"use client";

import { IconRoute } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { SettingsMenu } from "@/components/shared/settings-menu";
import { SiteNav } from "@/components/shared/site-nav";

/** Shared hit area for the wordmark, whether it links home or resets the map. */
export const BRAND_CONTROL_CLASS =
    "flex h-11 min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** The product name. The mark hides on a phone so the name and the section labels both fit. */
export function BrandLockup({ name }: { name: string }) {
    return (
        <>
            <span
                aria-hidden
                className="hidden size-7 shrink-0 items-center justify-center rounded-md bg-foreground text-background sm:flex"
            >
                <IconRoute className="size-4" />
            </span>
            <span className="truncate font-semibold text-sm tracking-tight">{name}</span>
        </>
    );
}

/**
 * The one application bar: wordmark, search, Map / Leaders, and settings.
 * Search and settings differ by section; the bar itself does not.
 */
export function AppHeader({
    brand,
    notice,
    search,
}: {
    brand: ReactNode;
    notice?: ReactNode;
    search: ReactNode;
}) {
    return (
        <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-sidebar px-3 sm:gap-3 sm:px-4">
            {brand}
            {notice}
            <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1.5">
                {search}
                <SiteNav />
                {/* Settings reads the query string, which would otherwise opt directory pages out of static rendering. */}
                <Suspense fallback={<span className="size-11 shrink-0" />}>
                    <SettingsMenu />
                </Suspense>
            </div>
        </header>
    );
}
