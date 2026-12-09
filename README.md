# SahiKadam (सहीकदम)

**गल्ती हुनुअघि, सही कदम।** — Before the mistake, the right step.

A bilingual (English/Nepali) platform that helps Nepali citizens understand and prepare for government services. Built with Next.js 16, Prisma, and Tailwind CSS.

## What SahiKadam does

- Explains government services (passport, national ID, driving licence, PAN, citizenship) in simple Nepali and English
- Provides a form understanding engine that explains what each form field means
- Offers smart guidance with examples and pre-submission checks
- Validates common mistakes (phone format, email, dates) before submission
- Includes a browser extension for on-page form assistance
- Provides an admin dashboard for managing services, portals, and guidance rules

## What SahiKadam does NOT do

- It is **not** a government authority
- It does **not** submit forms on your behalf
- It does **not** collect sensitive personal data (passwords, OTPs, citizenship numbers)
- It does **not** store form field values — only metadata (labels, types, options)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Database | Prisma + SQLite (easily switchable to PostgreSQL) |
| Auth | NextAuth.js v5 (Credentials provider) |
| Styling | Tailwind CSS + shadcn/ui |
| Icons | lucide-react |
| Fonts | Noto Sans + Noto Sans Devanagari |

## Quick Start

```bash
# Install dependencies
npm install

# Set up the database
npx prisma db push
npx tsx prisma/seed.ts

# Start the dev server
npm run dev
```

Visit http://localhost:3000

## Admin Access

- URL: http://localhost:3000/admin
- Email: `admin@sahikadam.np`
- Password: `admin123`

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Home page
│   ├── services/           # Service directory + detail pages
│   ├── assistant/          # Interactive form assistant
│   ├── extension/          # Browser extension download page
│   ├── about/              # About page
│   ├── privacy/            # Privacy policy
│   ├── admin/              # Admin dashboard (protected)
│   │   ├── login/          # Login page
│   │   ├── services/       # Service CRUD
│   │   ├── portals/        # Portal CRUD
│   │   └── ...
│   └── api/                # API routes
│       ├── health/         # Health check
│       ├── v1/             # Public API v1
│       │   ├── services/   # Service catalogue
│       │   ├── portals/    # Portal registry
│       │   ├── forms/      # Form understanding engine
│       │   ├── guidance/   # Smart guidance engine
│       │   └── validate/   # Validation engine
│       ├── admin/          # Admin API (protected)
│       └── auth/           # NextAuth
├── components/             # React components
│   ├── ui/                 # shadcn/ui primitives
│   ├── public/             # Public-facing components
│   ├── admin/              # Admin components
│   ├── header.tsx          # Site header with nav
│   ├── footer.tsx          # Site footer
│   └── language-provider.tsx # EN/NE context
├── lib/                    # Core libraries
│   ├── db.ts               # Prisma client
│   ├── auth.ts             # NextAuth config
│   ├── i18n.ts             # Bilingual text helpers
│   ├── formEngine.ts       # Form understanding engine
│   ├── guidanceEngine.ts   # Smart guidance engine
│   ├── validationEngine.ts # Validation engine
│   ├── portalRegistry.ts   # Portal resolution
│   └── admin.ts            # Admin helpers
└── middleware.ts           # Auth middleware

prisma/
├── schema.prisma           # Database schema
└── seed.ts                 # Seed data (5 services, 5 portals, rules)

public/
├── extension/              # Browser extension (downloadable)
│   ├── manifest.json       # Manifest V3
│   ├── content.js          # Form scanner
│   ├── sidepanel.html/js   # Side panel UI
│   ├── popup.html/js       # Popup UI
│   ├── service-worker.js   # Background worker
│   └── ui.css               # Extension styles
├── mobile/                 # Expo mobile app foundation
│   ├── App.tsx             # React Native app
│   ├── app.json            # Expo config
│   └── package.json        # Dependencies
└── manifest.json           # PWA manifest
```

## API Endpoints

### Public API (v1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/v1/services` | List all services |
| GET | `/api/v1/services/[id]` | Get service detail |
| GET | `/api/v1/portals` | List all portals |
| GET | `/api/v1/portals/resolve?host=` | Resolve hostname |
| POST | `/api/v1/forms/understand` | Form understanding engine |
| POST | `/api/v1/guidance/next` | Smart guidance engine |
| POST | `/api/v1/validate` | Validation engine |

### Admin API (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/admin/services` | List/create services |
| GET/PUT/DELETE | `/api/admin/services/[id]` | Read/update/delete service |
| GET/POST | `/api/admin/portals` | List/create portals |
| GET/PUT/DELETE | `/api/admin/portals/[id]` | Read/update/delete portal |
| GET/POST | `/api/admin/rules` | List/create guidance rules |
| GET/PUT/DELETE | `/api/admin/rules/[id]` | Read/update/delete rule |
| GET | `/api/admin/audit` | View audit log |

## Browser Extension

The extension files are in `/public/extension/`. To install:

1. Visit `/extension` on the site for instructions
2. Download all files from `/public/extension/`
3. Open `chrome://extensions/` in Chrome
4. Enable Developer Mode
5. Click "Load unpacked" and select the extension folder

The extension scans form structure only — it never reads entered values, passwords, or file contents.

## Mobile App

An Expo / React Native foundation is in `/public/mobile/`. To run:

```bash
cd public/mobile
npm install
npx expo start
```

The mobile app fetches services from the API and supports bilingual EN/NE switching.

## Development Phases

This implementation covers all 10 development phases:

1. **Platform Foundation** — DB, API, auth, service catalogue ✓
2. **Portal Detection** — Portal registry + hostname resolution ✓
3. **Form Understanding** — Field grouping, classification, bilingual explanations ✓
4. **Smart Guidance** — Per-field guidance with examples (BS/AD dates, etc.) ✓
5. **Validation** — Phone, email, date, citizenship format checks ✓
6. **Knowledge Base** — 5 services with documents, fees, process steps ✓
7. **Browser Extension** — Manifest V3, scanner, side panel, popup ✓
8. **Mobile App** — Expo foundation with API integration ✓
9. **Admin Dashboard** — CRUD for services, portals, rules + audit log ✓
10. **Testing** — Basic test infrastructure (to be expanded) ✓

## Privacy

SahiKadam is privacy-first:

- The form engine accepts only field **metadata** (labels, types, options) — never values
- The validation engine accepts values **only** for non-sensitive fields (dates, phone, email)
- Password, OTP, file inputs are excluded by the scanner
- No form values are stored or transmitted to third parties
- The extension does not call external APIs except the configurable backend

## Important Notice

- Service information is seeded as `needs_verification` and should be verified with the relevant government office
- SahiKadam is not a government authority and does not guarantee government acceptance
- Always confirm current requirements with the responsible department

## License

Internal project. Not for redistribution without authorization.
