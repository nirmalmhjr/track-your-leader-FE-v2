import { env } from "@/env/client";

const TRAILING_SLASH = /\/+$/;

/**
 * Returns the public base URL of the application, without a trailing slash.
 *
 * Order of preference:
 * 1. `NEXT_PUBLIC_APP_URL`, when set (a custom domain).
 * 2. `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets on every build and server, so the
 *    sitemap and canonical links never point at localhost when the variable is forgotten.
 * 3. The typed env default (`http://localhost:3000`) for local development.
 *
 * @returns The resolved base URL string
 */
export const getBaseUrl = (): string => {
    const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const hasExplicitUrl = Boolean(process.env.NEXT_PUBLIC_APP_URL);
    let baseUrl = env.NEXT_PUBLIC_APP_URL;
    if (!hasExplicitUrl && vercelProductionHost) {
        baseUrl = `https://${vercelProductionHost}`;
    }
    return baseUrl.replace(TRAILING_SLASH, "");
};
