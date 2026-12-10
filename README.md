# SahiKadam — सहीकदम

Helps people in Nepal prepare for government services before they apply: what to bring, what each form field means, and a check of their details. It never submits anything and never stores what people type.

Version 0.4.0. Web app, Chrome extension and Android app share one rule set. Nepali is the default language everywhere; English is one tap away.

## Built for every Nepali

- **Young people**: the home page starts from life moments (just turned 16, going abroad to study or work, learning to ride or drive, first job) and shows the services that usually come with each.
- **Elders**: a text-size button in the header (three levels, remembered), large tap targets, and a large-print checklist on every service page to print and tick with a pen at the office.
- **Families helping someone else**: a "helping my parents or grandparents" moment that switches to large text and points to the printable checklist.
- **Everyone**: Nepali first, Devanagari numerals in Nepali mode, works on small phones and slow connections, no account needed.

## The citizen workflow

1. **Find a service** on the home page or `/services` (search works in English and Nepali).
2. **Understand**: eligibility, fee, processing time, department, and whether the guide has been checked against the official source.
3. **Gather documents**: tick each document as it goes into the file. Ticks are saved in the browser (or on the phone). When every document is ticked, the «तयार / Ready» stamp lands on the file.
4. **Check your details**: name, date of birth (BS or AD), mobile, email, citizenship number. Validation runs in the browser; values are never sent or saved.
5. **Apply** on the official website, following the listed steps, then mark the file as applied.

`/files` lists every service the person has started. `/assistant` (Form helper) explains any form: paste its field names and get grouped explanations, with an on-device answer check for each field.

## Repository layout

| Path | What it is |
|---|---|
| `src/app` | Next.js App Router pages and API routes |
| `src/lib/rules` | The field rule system: types, built-in rules, engine, database loader |
| `src/lib/formEngine.ts`, `guidanceEngine.ts`, `validationEngine.ts` | Pure engines (tested in `tests/`) |
| `src/lib/journey.ts` | Browser-only progress store for the workflow |
| `src/components/journey`, `home`, `kit`, `assistant` | Citizen UI: workflow, home, shared pieces, form helper |
| `src/lib/copy.ts` | All citizen-facing text, in Nepali and English |
| `src/components/admin`, `src/app/admin` | Admin: services, portals, rules, audit log |
| `prisma/` | Schema and seed |
| `apps/extension` | Chrome MV3 extension |
| `apps/android` | Native Android app (Kotlin, Compose) |
| `scripts/export-rules.ts` | Exports the built-in rules to the extension and Android |

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env           # then set NEXTAUTH_SECRET (openssl rand -base64 48)
npm run db:push                # create the SQLite database
npm run db:generate
npm run db:seed                # categories, services, portals, rules, first admin
npm run dev                    # http://localhost:3000
```

The seed creates the admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. With no password in development it prints a generated one once. Re-running the seed never changes an existing admin's password and never overwrites rules edited in the admin (`npm run db:reset-rules` does that on purpose).

Production: `npm run build && npm start`. The server refuses to start without a `NEXTAUTH_SECRET` of at least 32 characters.

Checks: `npm test` (engines plus a server-render test of every citizen page), `npm run typecheck`, `npm run lint`.

## Field rules: one source for every client

A rule says which labels belong to a group (date, identity, contact…), and how to explain that group in English and Nepali. The first matching rule wins, in order.

- The **database** holds the live rules. Admins edit them at `/admin/rules`, which includes a live label tester. The engines reload them within 30 seconds.
- The **built-in set** (`src/lib/rules/defaultRules.ts`) seeds the database and is the fallback when the table is empty.
- `GET /api/v1/rules` serves the live set. The Android app caches it; the extension uses server guidance directly.
- **Offline fallbacks** in the extension and the Android app read a bundled `rules.json`. After changing the built-in rules, run `npm run rules:export` to refresh both copies.

The `ValidationRule` table is reference documentation for admins; the checks themselves are code in `validationEngine.ts`.

## Privacy invariants

These are enforced in code, not just promised:

- `/api/v1/forms/understand` and `/api/v1/guidance/next` reject any request that contains a `value` key.
- The web app validates in the browser. `/api/v1/validate` exists for other clients and ignores citizenship and national ID values entirely.
- Workflow progress (ticks, "applied") lives in `localStorage` on the web and DataStore on Android. Field values are never stored anywhere.
- The Android accessibility service never reads the text of an editable field or dropdown (that text is the person's input), skips password fields and the browser's own address bar, receives events only from browsers, and reads the screen only when the person taps **Check this page**.

## Public API (v1)

All `GET`/`POST`, CORS-open, no cookies.

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/services[?expand=kb]` | Published services; `expand=kb` adds documents, steps, fees and portals |
| `GET /api/v1/services/:id` | One published service with its knowledge base |
| `GET /api/v1/portals` | Portal registry |
| `GET /api/v1/portals/resolve?host=` | Is this hostname a registered portal? Walks up to parent domains |
| `GET /api/v1/rules` | Live field rule set and its version |
| `POST /api/v1/forms/understand` | `{fields:[{label,kind,required}]}` → groups |
| `POST /api/v1/guidance/next` | Same input → per-field guidance |
| `POST /api/v1/validate` | Fields with values → issues (identity numbers ignored) |

## Admin roles

| Action | Editor | Admin |
|---|---|---|
| Create and edit services and portals | yes | yes |
| Mark a service or portal verified | no | yes |
| Delete services or portals | no | yes |
| Edit field rules | no | yes |
| View the audit log | no | yes |

Roles are re-read from the database on every admin API call. Login is limited to 5 attempts per email per 15 minutes (in-memory, per process).

## Browser extension

1. Set `SAHIKADAM_DEFAULT_API` in `apps/extension/config.js` to your server, and add the same origin to `host_permissions` and `connect-src` in `manifest.json`.
2. Chrome → `chrome://extensions` → Developer mode → Load unpacked → `apps/extension`.

People can override the server address in the side panel footer. When the server is unreachable, the panel falls back to the bundled rules and says so.

## Android app

```bash
cd apps/android
./gradlew testDebugUnitTest             # JVM tests: rules and label handling
./gradlew assembleDebug                 # talks to http://10.0.2.2:3000 (emulator → host)
./gradlew assembleRelease -Psahikadam.apiBaseUrl=https://your-domain
```

A release build without `sahikadam.apiBaseUrl` has no service list (the form helper still works from the bundled rules), and the home screen says so. Release builds allow HTTPS only.

The floating helper needs two permissions the person grants in system settings: **Display over other apps**, and **SahiKadam form helper** under Accessibility. Google Play restricts the Accessibility API; publishing requires the Play Console accessibility declaration and an in-app prominent disclosure before the person enables it.

## Known limits

- Bikram Sambat dates are checked for month 1–12 and day 1–32 only. Exact BS month lengths need a sourced calendar table, which is not included.
- The National ID number length check is off (`NATIONAL_ID_DIGIT_COUNT = null`) until the format is confirmed from an official source.
- Seeded fees, documents and portal hostnames are marked "not yet checked" until an admin verifies them against official sources.
- The login limiter and rule cache are per process; use a shared store if you run several instances.
