import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
    // Used when no locale matches
    defaultLocale: "en",

    // Automatically redirect based on the user's preferred languages
    localeDetection: true,

    // The prefix strategy to use for the generated routes. "as-needed" means that the default locale won't have a prefix, while all other locales will.
    localePrefix: "as-needed",
    // Only locales with message files: an untranslated locale would serve English duplicates
    locales: ["en", "ne"],
});

export type TLocales = (typeof routing)["locales"][number];
