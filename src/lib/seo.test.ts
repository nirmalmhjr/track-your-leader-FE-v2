import assert from "node:assert/strict";
import { test } from "node:test";

import { buildAlternates, serializeJsonLd, toSupportedLocale } from "@/lib/seo";

test("toSupportedLocale keeps supported locales and falls back to the default", () => {
    assert.equal(toSupportedLocale("ne"), "ne");
    assert.equal(toSupportedLocale("fr"), "en");
});

test("buildAlternates links every locale and marks the page's own URL canonical", () => {
    const english = buildAlternates("/leaders", "en");
    const nepali = buildAlternates("/leaders", "ne");
    assert.ok(english.canonical.endsWith("/leaders"));
    assert.ok(nepali.canonical.endsWith("/ne/leaders"));
    assert.deepEqual(Object.keys(english.languages).sort(), ["en", "ne", "x-default"]);
    assert.equal(english.languages["x-default"], english.canonical);
});

test("serializeJsonLd cannot close the script tag it is written into", () => {
    const text = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    assert.ok(!text.includes("<"));
    assert.deepEqual(JSON.parse(text), { name: "</script><script>alert(1)</script>" });
});
