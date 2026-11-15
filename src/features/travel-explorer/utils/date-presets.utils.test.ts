import assert from "node:assert/strict";
import { test } from "node:test";

import {
    findMatchingPreset,
    fixedRangeParams,
    getPresetRange,
    presetParams,
    resolveDateRange,
} from "@/features/travel-explorer/utils/date-presets.utils";

const TODAY = "2026-11-15";

test("around30 spans the past and next 30 days", () => {
    assert.deepEqual(getPresetRange("around30", TODAY), { from: "2026-10-16", to: "2026-12-15" });
});

test("past30 still ends today", () => {
    assert.deepEqual(getPresetRange("past30", TODAY), { from: "2026-10-16", to: TODAY });
});

test("findMatchingPreset tells around30 and past30 apart", () => {
    assert.equal(findMatchingPreset({ from: "2026-10-16", to: "2026-12-15" }, TODAY), "around30");
    assert.equal(findMatchingPreset({ from: "2026-10-16", to: TODAY }, TODAY), "past30");
    assert.equal(findMatchingPreset({ from: "2026-10-01", to: TODAY }, TODAY), null);
});

const NO_DATES = { from: null, range: null, to: null };

test("a preset in the URL is resolved against today, so shared links stay current", () => {
    const params = { ...NO_DATES, range: "past30" as const };
    assert.deepEqual(resolveDateRange({ ...params, isCountryLevel: true, today: TODAY }), {
        from: "2026-10-16",
        to: TODAY,
    });
    assert.deepEqual(resolveDateRange({ ...params, isCountryLevel: true, today: "2027-03-01" }), {
        from: "2027-01-30",
        to: "2027-03-01",
    });
});

test("fixed dates are used as they are", () => {
    const params = { from: "2025-01-01", range: null, to: "2025-12-31" };
    assert.deepEqual(resolveDateRange({ ...params, isCountryLevel: true, today: TODAY }), {
        from: "2025-01-01",
        to: "2025-12-31",
    });
});

test("a country with no dates in the URL opens on the default range; the world on all dates", () => {
    assert.deepEqual(resolveDateRange({ ...NO_DATES, isCountryLevel: true, today: TODAY }), {
        from: "2026-10-16",
        to: "2026-12-15",
    });
    assert.deepEqual(resolveDateRange({ ...NO_DATES, isCountryLevel: false, today: TODAY }), {
        from: null,
        to: null,
    });
});

test("all dates is written out inside a country and left unset in the world view", () => {
    assert.deepEqual(presetParams("all", true), { ...NO_DATES, range: "all" });
    assert.deepEqual(presetParams("all", false), NO_DATES);
    assert.deepEqual(presetParams("next90", false), { ...NO_DATES, range: "next90" });
});

test("fixed ranges replace any preset, and an empty range means all dates", () => {
    assert.deepEqual(fixedRangeParams({ from: "2025-01-01", to: "2025-12-31" }, true), {
        from: "2025-01-01",
        range: null,
        to: "2025-12-31",
    });
    assert.deepEqual(fixedRangeParams({ from: null, to: null }, true), {
        ...NO_DATES,
        range: "all",
    });
});
