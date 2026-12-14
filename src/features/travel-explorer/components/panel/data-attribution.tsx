"use client";

import { useTranslations } from "next-intl";

import { DataCredit } from "@/components/shared/data-credit";
import { useExplorerData } from "@/features/travel-explorer/hooks/use-explorer-data";
import { useTravelFormat } from "@/hooks/use-travel-format";

/** Credits the data sources (required by the Wikipedia, GOV.UK, Canadian, UK Parliament, WHO and IPEA licences) or flags the fictional samples. */
export function DataAttribution() {
    const t = useTranslations("Explorer.panel");
    const format = useTravelFormat();
    const { dataSource, updatedOn } = useExplorerData();
    const isSample = dataSource === "sample";

    return (
        <div className="px-4 pt-2 pb-4">
            <DataCredit
                attribution={t("attribution")}
                sampleLabel={isSample ? t("sampleData") : null}
                sourcesLabel={t("sources")}
                updatedLabel={
                    !isSample && updatedOn ? t("updatedOn", { date: format.date(updatedOn) }) : null
                }
            />
        </div>
    );
}
