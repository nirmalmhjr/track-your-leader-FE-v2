"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";

import { AppHeader, BRAND_CONTROL_CLASS, BrandLockup } from "@/components/shared/app-header";
import { badgeVariants } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ExplorerSearch } from "@/features/travel-explorer/components/header/explorer-search";
import { useExplorerData } from "@/features/travel-explorer/hooks/use-explorer-data";
import { useExplorerState } from "@/features/travel-explorer/hooks/use-explorer-state";
import { cn } from "@/lib/utils";

/** Slim application bar: brand, a notice while showing sample data, search, sections and settings. */
export function ExplorerHeader() {
    const t = useTranslations("Explorer.app");
    const { goToLevel } = useExplorerState();
    const goToWorld = useCallback(() => goToLevel("world"), [goToLevel]);
    const { dataSource } = useExplorerData();

    return (
        <AppHeader
            brand={
                <button className={BRAND_CONTROL_CLASS} onClick={goToWorld} type="button">
                    <BrandLockup name={t("name")} />
                </button>
            }
            notice={
                dataSource === "sample" ? (
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <button
                                    className={cn(
                                        badgeVariants({ variant: "outline" }),
                                        "hidden cursor-help sm:inline-flex"
                                    )}
                                    type="button"
                                />
                            }
                        >
                            {t("sampleData")}
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64" side="bottom">
                            {t("sampleDataDescription")}
                        </TooltipContent>
                    </Tooltip>
                ) : null
            }
            search={<ExplorerSearch />}
        />
    );
}
