"use client";

import { useTranslations } from "next-intl";

import { CountryFlag } from "@/components/shared/country-flag";
import { OfficialAvatar } from "@/components/shared/official-avatar";
import { ROUTES } from "@/configs/routes";
import { PartyChip } from "@/features/leaders/components/party-chip";
import type { LeaderEntry, PartyColors } from "@/features/leaders/types/leaders.types";
import { useTravelFormat } from "@/hooks/use-travel-format";
import { Link } from "@/i18n/navigation";
import { getCountryReference } from "@/lib/geo/country-reference";
import { getTermYears } from "@/lib/travel/offices.utils";
import {
    getOtherCurrentPositions,
    getPortfolioName,
    getPrimaryPosition,
    isCurrentPosition,
} from "@/lib/travel/officials.utils";
import { cn } from "@/lib/utils";
import type { Official, Position, TravelRecord } from "@/types/travel.types";

type LeaderCardVariant = "card" | "feature" | "row";

interface LeaderCardProps {
    entry: LeaderEntry;
    /** Headline figure; defaults to the official's trip count. */
    figure?: { label: string; value: number };
    /** Colours of the party chips; with them, the party shows as a chip, or as unrecorded. */
    partyColors?: PartyColors;
    /** Show the official's country; redundant on a country's own page. */
    showCountry?: boolean;
    /** Say "In office" or "Former" before the years; redundant under an "In office" heading. */
    showStatus?: boolean;
    /**
     * `card` is a person in a grid. `feature` leads the most-travelled list.
     * `row` is a compact line under that leader.
     */
    variant?: LeaderCardVariant;
}

function TripLine({
    label,
    record,
    tone,
}: {
    label: string;
    record: TravelRecord;
    tone: "past" | "future";
}) {
    const format = useTravelFormat();

    return (
        <div className="flex min-w-0 items-baseline gap-2">
            <dt className="flex w-12 shrink-0 items-center gap-1.5 text-muted-foreground">
                <span
                    aria-hidden
                    className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        tone === "past"
                            ? "bg-travel-completed"
                            : "border border-travel-upcoming bg-transparent"
                    )}
                />
                {label}
            </dt>
            <dd className="min-w-0 truncate">
                <span className="text-foreground">
                    {format.placeWithCountry(record.destination)}
                </span>
                <span className="text-muted-foreground"> · {format.tripStart(record)}</span>
            </dd>
        </div>
    );
}

/**
 * "In office · since 2025" or "Former · 2017 – 2021", falling back to the bare status. Without
 * the status it is just "Since 2025", or nothing when the start isn't recorded.
 */
function TenureLine({ position, showStatus }: { position: Position; showStatus: boolean }) {
    const t = useTranslations("Leaders.card");
    const format = useTravelFormat();
    const isInOffice = isCurrentPosition(position);
    const { start, end } = getTermYears(position);
    const startYear = start ? format.year(start) : null;
    const endYear = end ? format.year(end) : null;

    let label: string | null;
    if (isInOffice && !showStatus) {
        label = startYear ? t("since", { year: startYear }) : null;
    } else if (isInOffice) {
        label = startYear ? t("inOfficeSince", { year: startYear }) : t("inOffice");
    } else {
        const years =
            startYear && endYear && startYear !== endYear
                ? `${startYear} – ${endYear}`
                : (endYear ?? startYear);
        label = years ? t("formerYears", { years }) : t("former");
    }
    if (!label) {
        return null;
    }

    return (
        <span className="flex min-w-0 items-center gap-1.5 text-xs">
            <span
                aria-hidden
                className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isInOffice ? "bg-primary" : "bg-muted-foreground/50"
                )}
            />
            <span
                className={cn(
                    "text-pretty tabular-nums",
                    isInOffice ? "font-medium text-primary" : "text-muted-foreground"
                )}
            >
                {label}
            </span>
        </span>
    );
}

/** "Also Defence · Home Affairs": the other offices an official holds today, if any. */
function OtherOfficesLine({ official }: { official: Official }) {
    const t = useTranslations("Leaders.card");
    const others = getOtherCurrentPositions(official);
    if (others.length === 0) {
        return null;
    }

    return (
        <span className="line-clamp-2 text-muted-foreground text-xs leading-snug">
            {t("also")}{" "}
            <span className="font-medium text-foreground">
                {others.map((position) => getPortfolioName(position.title)).join(" · ")}
            </span>
        </span>
    );
}

/** "Also in office in 14 other countries": a shared head of state's other realms, if any. */
function OtherCountriesLine({ countries }: { countries: readonly string[] | undefined }) {
    const t = useTranslations("Leaders.card");
    const format = useTravelFormat();
    if (!countries || countries.length === 0) {
        return null;
    }

    return (
        <span className="text-muted-foreground text-xs leading-snug">
            {t("alsoInCountries", {
                count: countries.length,
                countLabel: format.number(countries.length),
            })}
        </span>
    );
}

const LINK_CLASS = "group outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function TravelFigure({
    label,
    size,
    value,
}: {
    label: string;
    size: "card" | "feature" | "row";
    value: string;
}) {
    return (
        <div
            className={cn(
                "shrink-0 text-right",
                size === "feature" && "max-sm:text-left",
                size === "card" && "w-16",
                size === "row" && "w-24"
            )}
        >
            <span
                className={cn(
                    "block font-semibold tabular-nums leading-none",
                    size === "feature" && "text-4xl sm:text-5xl",
                    size === "row" && "text-xl",
                    size === "card" && "text-2xl"
                )}
            >
                {value}
            </span>
            <span className="mt-1 block text-muted-foreground text-xs leading-tight">{label}</span>
        </div>
    );
}

function TripSummary({ summary }: { summary: LeaderEntry["summary"] }) {
    const t = useTranslations("Leaders.card");

    return (
        <dl className="mt-auto flex flex-col gap-1 border-t pt-3 text-xs">
            {summary.lastTrip ? (
                <TripLine label={t("last")} record={summary.lastTrip} tone="past" />
            ) : null}
            {summary.nextTrip ? (
                <TripLine label={t("next")} record={summary.nextTrip} tone="future" />
            ) : null}
            {summary.lastTrip || summary.nextTrip ? null : (
                <div className="text-muted-foreground">
                    <dt className="sr-only">{t("last")}</dt>
                    <dd>{t("noTrips")}</dd>
                </div>
            )}
        </dl>
    );
}

/** A leader linking to their profile, with their travel at a glance. */
export function LeaderCard({
    entry,
    figure,
    partyColors,
    showCountry = false,
    showStatus = true,
    variant = "card",
}: LeaderCardProps) {
    const t = useTranslations("Leaders.card");
    const format = useTravelFormat();
    const { official, summary } = entry;
    const position = getPrimaryPosition(official);
    const reference = getCountryReference(official.countryCode);
    const href = ROUTES.leadersProfile(official.countryCode, official.id);
    const figureValue = format.number(figure?.value ?? summary.tripCount);
    const figureLabel = figure?.label ?? t("trips", { count: summary.tripCount });
    const place = [
        showCountry ? format.countryName(official.countryCode) : null,
        partyColors ? null : official.party,
    ]
        .filter(Boolean)
        .join(" · ");

    if (variant === "row") {
        return (
            <Link
                className={cn(
                    LINK_CLASS,
                    "flex min-h-11 items-center gap-3 rounded-md px-1 py-3 focus-visible:bg-accent/40"
                )}
                href={href}
            >
                <OfficialAvatar official={official} size="lg" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-2 font-semibold leading-snug group-hover:underline group-hover:underline-offset-2">
                        {official.fullName}
                    </span>
                    <span className="line-clamp-2 text-muted-foreground text-sm leading-snug">
                        {position.title}
                    </span>
                    {showCountry ? (
                        <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground text-xs">
                            <CountryFlag alpha2={reference?.alpha2} size="sm" />
                            <span className="truncate">
                                {format.countryName(official.countryCode)}
                            </span>
                        </span>
                    ) : null}
                </span>
                <TravelFigure label={figureLabel} size="row" value={figureValue} />
            </Link>
        );
    }

    return (
        <Link
            className={cn(
                LINK_CLASS,
                "flex h-full flex-col gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-accent/30 focus-visible:border-ring",
                variant === "feature" && "p-5 sm:p-6"
            )}
            href={href}
        >
            <div
                className={cn(
                    "flex items-start gap-3",
                    variant === "feature" && "flex-col sm:flex-row sm:items-center sm:gap-5"
                )}
            >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                    <OfficialAvatar
                        className={variant === "feature" ? "size-16 sm:size-20" : undefined}
                        official={official}
                        size="xl"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span
                            className={cn(
                                "line-clamp-2 font-semibold leading-snug group-hover:underline group-hover:underline-offset-2",
                                variant === "feature" && "text-xl tracking-tight sm:text-3xl"
                            )}
                        >
                            {official.fullName}
                        </span>
                        <span className="line-clamp-2 text-muted-foreground text-sm leading-snug">
                            {position.title}
                        </span>
                        <TenureLine position={position} showStatus={showStatus} />
                        <OtherOfficesLine official={official} />
                        <OtherCountriesLine countries={entry.otherCountries} />
                        {partyColors ? (
                            <PartyChip
                                className="mt-1 self-start"
                                colors={partyColors}
                                party={official.party}
                            />
                        ) : null}
                        {place ? (
                            <span className="mt-1 flex min-w-0 items-start gap-1.5 text-muted-foreground text-xs">
                                {showCountry ? (
                                    <CountryFlag
                                        alpha2={reference?.alpha2}
                                        className="mt-0.5"
                                        size="sm"
                                    />
                                ) : null}
                                <span className="text-pretty">{place}</span>
                            </span>
                        ) : null}
                    </div>
                </div>
                <TravelFigure label={figureLabel} size={variant} value={figureValue} />
            </div>
            <TripSummary summary={summary} />
        </Link>
    );
}
