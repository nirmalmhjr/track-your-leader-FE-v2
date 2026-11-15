import { addDays, addMonths } from "@/lib/travel/date.utils";
import type { IsoDate } from "@/types/travel.types";

export const DATE_PRESETS = [
    "all",
    "around30",
    "past30",
    "past6m",
    "past12m",
    "thisYear",
    "lastYear",
    "next90",
    "upcoming",
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number];

export interface DateRange {
    from: IsoDate | null;
    to: IsoDate | null;
}

const DAYS_IN_MONTH_WINDOW = 30;
const DAYS_IN_QUARTER_WINDOW = 90;

/**
 * Resolves a relative date preset against today's date.
 *
 * @param preset - Preset identifier.
 * @param today - Reference date.
 * @returns Inclusive date range; `null` bounds are open-ended.
 */
export const getPresetRange = (preset: DatePreset, today: IsoDate): DateRange => {
    const year = Number(today.slice(0, 4));

    switch (preset) {
        case "around30":
            return {
                from: addDays(today, -DAYS_IN_MONTH_WINDOW),
                to: addDays(today, DAYS_IN_MONTH_WINDOW),
            };
        case "past30":
            return { from: addDays(today, -DAYS_IN_MONTH_WINDOW), to: today };
        case "past6m":
            return { from: addMonths(today, -6), to: today };
        case "past12m":
            return { from: addMonths(today, -12), to: today };
        case "thisYear":
            return { from: `${year}-01-01`, to: `${year}-12-31` };
        case "lastYear":
            return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` };
        case "next90":
            return { from: today, to: addDays(today, DAYS_IN_QUARTER_WINDOW) };
        case "upcoming":
            return { from: today, to: null };
        default:
            return { from: null, to: null };
    }
};

/**
 * Finds the preset that produces exactly the given range.
 *
 * @param range - Active date range.
 * @param today - Reference date.
 * @returns The matching preset, or `null` for a custom range.
 */
export const findMatchingPreset = (range: DateRange, today: IsoDate): DatePreset | null =>
    DATE_PRESETS.find((preset) => {
        const candidate = getPresetRange(preset, today);
        return candidate.from === range.from && candidate.to === range.to;
    }) ?? null;

/**
 * Range applied when a country is open and the URL names no dates: the past and next 30 days,
 * so planned trips show alongside recent ones.
 */
export const COUNTRY_DEFAULT_DATE_PRESET: DatePreset = "around30";

/** How the date range is written to the URL: a relative preset, or fixed dates. */
export interface DateParams {
    from: IsoDate | null;
    range: DatePreset | null;
    to: IsoDate | null;
}

interface ResolveDateRangeInput extends DateParams {
    /** A country (or one of its officials) is open. */
    isCountryLevel: boolean;
    today: IsoDate;
}

/**
 * The date range in effect. A preset is resolved against today, so a shared link keeps meaning
 * "the past 30 days" whenever it is opened; fixed dates are used as they are; with neither, a
 * country opens on `COUNTRY_DEFAULT_DATE_PRESET` and the world view on all dates.
 *
 * @param input - URL date parameters, the level and today's date.
 * @returns Inclusive date range; `null` bounds are open-ended.
 */
export const resolveDateRange = ({
    from,
    isCountryLevel,
    range,
    to,
    today,
}: ResolveDateRangeInput): DateRange => {
    if (range) {
        return getPresetRange(range, today);
    }
    if (from !== null || to !== null) {
        return { from, to };
    }
    return isCountryLevel
        ? getPresetRange(COUNTRY_DEFAULT_DATE_PRESET, today)
        : { from: null, to: null };
};

/**
 * URL parameters for a preset. "All dates" is written out inside a country, where leaving it
 * unset would mean the default range instead.
 *
 * @param preset - Chosen preset.
 * @param isCountryLevel - A country is open.
 * @returns The parameters to store.
 */
export const presetParams = (preset: DatePreset, isCountryLevel: boolean): DateParams => ({
    from: null,
    range: preset === "all" && !isCountryLevel ? null : preset,
    to: null,
});

/**
 * URL parameters for fixed dates, such as a custom range or a calendar year. An empty range
 * means all dates.
 *
 * @param range - Chosen range.
 * @param isCountryLevel - A country is open.
 * @returns The parameters to store.
 */
export const fixedRangeParams = (range: DateRange, isCountryLevel: boolean): DateParams =>
    range.from === null && range.to === null
        ? presetParams("all", isCountryLevel)
        : { from: range.from, range: null, to: range.to };
