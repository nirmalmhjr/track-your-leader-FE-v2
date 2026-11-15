import assert from "node:assert/strict";
import { test } from "node:test";

import {
    findMatchingPreset,
    getPresetRange,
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
