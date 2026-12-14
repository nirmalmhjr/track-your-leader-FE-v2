import { getTranslations } from "next-intl/server";

import { DataCredit } from "@/components/shared/data-credit";
import { getTravelFormat } from "@/lib/travel/travel-format.server";
import type { IsoDate } from "@/types/travel.types";

/** Credits the data sources, as their licences require, and says when the data was updated. */
export async function DirectoryFooter({ updatedOn }: { updatedOn: IsoDate | null }) {
    const [t, format] = await Promise.all([getTranslations("Explorer.panel"), getTravelFormat()]);

    return (
        <footer className="border-t pt-6">
            <DataCredit
                attribution={t("attribution")}
                sampleLabel={updatedOn ? null : t("sampleData")}
                sourcesLabel={t("sources")}
                updatedLabel={updatedOn ? t("updatedOn", { date: format.date(updatedOn) }) : null}
            />
        </footer>
    );
}
