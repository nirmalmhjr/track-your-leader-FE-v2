# Moving the data to MongoDB and an API

Today the app reads static files the pipeline publishes in `public/data/`. This document is the
plan for moving that data into MongoDB and serving it through a REST API, one call per screen
section, without rewriting the app.

## Decisions

| Part | Choice | Why |
| --- | --- | --- |
| Database | MongoDB Atlas, free cluster (M0) | Free with no time limit; the data fits; the team knows MongoDB. |
| API | Express 5 + TypeScript, REST, read-only for the public | Familiar; REST `GET` responses cache well; Express 5 forwards errors from `async` handlers on its own. |
| Code | A separate repository, `track-your-leader-backend` | Deployed on its own; keeps database credentials and the long-running pipeline out of the frontend. |
| Hosting | A second Vercel project | Vercel runs an Express app as a single function with zero configuration, and it doesn't sleep between visits. |
| Scheduled data updates | GitHub Actions in the backend repo | Free; runs far longer than a serverless function may (the full sweep takes up to an hour). Fast sources daily, bulk sources twice a week. |

Limits to keep in mind:

- **Atlas free cluster:** 512 MB of storage, about 100 operations per second, no backups, and
  idle clusters may be paused. API responses are cached so most visits never reach the database,
  and the pipeline can always rebuild the data.
- **Vercel Hobby plan:** for non-commercial use. Check the terms before adding donations; the
  same Express app runs unchanged on Render, Railway or a VPS.

## What is already in place in this app

- **Two data seams.** The map explorer loads everything through a `TravelDataClient`
  (`src/features/travel-explorer/data/travel-data-client.ts`); the server-rendered leaders pages
  read through `LeadersDataSource` (`src/features/leaders/data/leaders-data.server.ts`). An API
  implementation of each replaces the static-file one without touching components.
- **API settings.** `NEXT_PUBLIC_API_URL` is already declared in `src/env/client.ts`, and
  `src/lib/api/client.ts` calls `${NEXT_PUBLIC_API_URL}/api`, so every endpoint lives under `/api`.
- **Stable ids.** Officials have readable ids that survive pipeline runs (`narendra-modi`); trips
  have `<officialId>--<startDate>--<destination ISO3>`. They become `_id` in MongoDB, so the
  pipeline can upsert and shared links keep working.
- **Validated shapes.** `src/features/travel-explorer/data/generated-data.schema.ts` (Zod)
  defines officials and trips; the backend validates with the same schemas.

## Size of the data

Measured in October 2026:

| Source | Contents | Size as JSON |
| --- | --- | --- |
| `public/data/countries/*.json` | 201 countries: 42,053 officials (including former ones without trips) and 108,009 trips | ~150 MB |
| `public/data/people/*.json` | Legislators, judges, diplomats and others without trips | ~71 MB |
| `scripts/data-pipeline/state/` | Pipeline bookmarks | ~1.4 MB |
| `scripts/data-pipeline/.cache/` | Raw HTTP responses | ~22 GB, **never** goes in the database |

Officials and trips fit the free cluster comfortably. People are imported after them and only if
the storage graph leaves room; until then profile pages for people keep reading the files.

## Collections

| Collection | One document per | Shape | Indexes |
| --- | --- | --- | --- |
| `countries` | country | `{ _id: "NPL", capital: Place, governmentSystem, region }`. Names are not stored: the app localizes them from the code. | `_id` |
| `officials` | official | the official record in `countries/<ISO3>.json` (`fullName`, `positions[]`, `party`, `photoUrl`, `summary`, `sources[]`, `aliases[]`, `wikidataId`, `countryCode`) | `countryCode`; `wikidataId`; text index on `fullName` + `aliases` |
| `trips` | merged trip | the trip record (`officialId`, `startDate`, `endDate`, `datePrecision`, `destination`, `type`, `purpose`, `eventName`, `engagements[]`, `sources[]`, `statusHint`) plus `originCountryCode` | `{ officialId: 1, startDate: -1 }`; `{ originCountryCode: 1, startDate: -1 }`; `{ "destination.countryCode": 1, startDate: -1 }` |
| `people` | person without trips | same shape as an official | `countryCode`; text index on `fullName` |
| `pipeline_state` | source | bookmarks for the incremental sync (last revision ids, ETags, dataset versions) | `_id` = source id |

Per-source trip claims are not stored for now; the pipeline merges them before writing `trips`.
Add a `claims` collection later if the storage allows and a feature needs them.

Status (completed / upcoming / planned / cancelled) is **not stored**: it depends on today's
date. The API computes it with the same rule as `resolveTravelStatus`.

## Endpoints

All paths start with `/api`. Lists accept the filters the app keeps in the URL
(`src/features/travel-explorer/hooks/use-explorer-state.ts`): `from`, `to`, `type`, `status`,
`region`, `dest`, `portfolio`, `roles`, `tenure`, `party`, `q`, `city`, `prev`. The app resolves
its relative `range` preset (e.g. `past30`) into `from` and `to` before calling, so the API only
ever sees dates.

| Section | Call | Returns |
| --- | --- | --- |
| Health check | `GET /api/health` | `{ ok: true }` and whether the database answers |
| World map shading, world stats, country list | `GET /api/stats/world?…filters` | trips per origin country, totals, upcoming count |
| Country list | `GET /api/countries` | every country with its official and trip counts |
| Search (⌘K) | `GET /api/search?q=nep&limit=20` | ranked countries and officials (name, title, country, photo) |
| Country header and stats | `GET /api/countries/:code` | country, counts of officials, trips, destinations, upcoming |
| Officials tab | `GET /api/countries/:code/officials?…filters&sort=rank` | officials with trip counts and last/next trip |
| Trips tab | `GET /api/countries/:code/trips?…filters&page=` | trips, newest first, paginated |
| Visitors tab | `GET /api/countries/:code/visitors?…filters&page=` | trips whose destination is the country |
| Map routes for a country | `GET /api/countries/:code/routes?…filters` | destinations with counts and coordinates |
| Official page | `GET /api/officials/:id` and `GET /api/officials/:id/trips?…filters` | person (official, or from `people`), then their trips |
| Trip page | `GET /api/trips/:id` | one trip with sources |

Paginate trip lists (the UK alone has 5,000+ trips). The data changes at most once a day, so
responses carry `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400`:
the CDN answers most requests and the free cluster stays well under its rate limit.

## Loading the data

1. **Once:** an import script in the backend reads this repo's `public/data/countries/*.json`
   (and later `people/*.json`) and upserts every document by `_id`
   (`bulkWrite` with `replaceOne` + `upsert: true`), then creates the indexes.
2. **Then:** the pipeline moves into the backend repo and writes straight to MongoDB at the end
   of each run: for each country it changed, upsert its officials and trips and delete that
   country's documents whose ids are gone. GitHub Actions runs it on a schedule.
3. The connection string lives only in `MONGODB_URI`: in the backend's `.env` locally, and as a
   secret in Vercel and in GitHub Actions. It is never committed and never sent to the browser.

## Switching the app over

1. Deploy the backend and set `NEXT_PUBLIC_API_URL` in this app's Vercel project.
2. Add an API `TravelDataClient` and an API `LeadersDataSource`, and switch to them.
3. Move filtering from the browser to the API section by section: the map can keep using the
   index while the panel tabs switch to their endpoints.
4. Once nothing reads `public/data/`, delete it and the data workflows from this repo.

## Security checklist

- The public API only reads; anything that writes (the pipeline, a "sync now" endpoint) runs
  with a secret the public never sees.
- The database user the API connects with has read-only rights; the pipeline uses its own user.
- CORS allows only the site's own domains.
- Every query parameter is validated (Zod) before it reaches a query, and page sizes are capped.
- Rate limiting on the API, and Atlas network access limited where the host allows it.
