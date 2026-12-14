interface DataCreditProps {
    /** Licence line, shown when Sources is opened. */
    attribution: string;
    /** Set when the page is showing fictional sample data, instead of a date. */
    sampleLabel: string | null;
    sourcesLabel: string;
    /** Already formatted, for example "Updated 14 Dec 2026". */
    updatedLabel: string | null;
}

/**
 * When the record was updated, and the licence credit behind a disclosure.
 * The credit stays reachable without sitting on the page as a wall of small text.
 */
export function DataCredit({
    attribution,
    sampleLabel,
    sourcesLabel,
    updatedLabel,
}: DataCreditProps) {
    if (sampleLabel) {
        return <p className="text-muted-foreground text-xs leading-relaxed">{sampleLabel}</p>;
    }

    return (
        <div className="text-muted-foreground text-xs leading-relaxed">
            {updatedLabel ? <p>{updatedLabel}</p> : null}
            <details className="mt-1">
                <summary className="w-fit cursor-pointer rounded-sm underline-offset-2 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
                    {sourcesLabel}
                </summary>
                <p className="mt-2 max-w-[65ch]">{attribution}</p>
            </details>
        </div>
    );
}
