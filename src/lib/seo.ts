import { getPathname } from "@/i18n/navigation";
import { routing, type TLocales } from "@/i18n/routing";
import { getBaseUrl } from "@/lib/base-url";

/** Characters that could close a `<script>` block or break the page's HTML. */
const UNSAFE_SCRIPT_CHARACTERS = /[<>&\u2028\u2029]/g;

/**
 * Narrows a route's locale param to a supported locale.
 *
 * @param locale - Locale from the route or `getLocale()`.
 * @returns The locale, or the default when it isn't supported.
 */
export const toSupportedLocale = (locale: string): TLocales =>
    routing.locales.find((candidate) => candidate === locale) ?? routing.defaultLocale;

/**
 * Absolute URL of a page in one locale; the default locale has no prefix (`/leaders`, `/ne/leaders`).
 *
 * @param href - Locale-less path from `ROUTES`.
 * @param locale - Target locale.
 * @returns The absolute URL.
 */
export const localizedUrl = (href: string, locale: TLocales): string =>
    `${getBaseUrl()}${getPathname({ href, locale })}`;

/**
 * Absolute URL of a page in every supported locale, keyed by language code.
 *
 * @param href - Locale-less path from `ROUTES`.
 * @returns One URL per locale.
 */
export const languageUrls = (href: string): Record<TLocales, string> =>
    Object.fromEntries(
        routing.locales.map((locale) => [locale, localizedUrl(href, locale)])
    ) as Record<TLocales, string>;

/**
 * Canonical and `hreflang` links for a page, so each locale counts as one page and not as
 * duplicates of the others.
 *
 * @param href - Locale-less path from `ROUTES`.
 * @param locale - Locale of the page being rendered.
 * @returns The `alternates` metadata.
 */
export const buildAlternates = (
    href: string,
    locale: string
): { canonical: string; languages: Record<string, string> } => ({
    canonical: localizedUrl(href, toSupportedLocale(locale)),
    languages: {
        ...languageUrls(href),
        "x-default": localizedUrl(href, routing.defaultLocale),
    },
});

/**
 * Serializes structured data for a `<script type="application/ld+json">` tag, escaping the
 * characters that could end the script early.
 *
 * @param data - A schema.org object.
 * @returns Safe JSON text.
 */
export const serializeJsonLd = (data: Record<string, unknown>): string =>
    JSON.stringify(data).replace(
        UNSAFE_SCRIPT_CHARACTERS,
        (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
    );
