# SahiKadam (सहीकदम)

**गल्ती हुनुअघि, सही कदम।**

A bilingual (Nepali / English) platform that helps people understand and prepare for Nepal government services.

## Phase 1 — Foundation + Phase 2 — Detection + Phase 3 — Form Understanding

The current Phase 1 build focuses on a clean, low-friction public experience and consistent platform foundations.

### Web experience
- Minimal navigation: Services, How it works and About.
- One clear primary action on the home page.
- Simple service directory with search.
- Bilingual English / Nepali interface.
- Responsive layout for desktop, tablet and mobile browsers.
- Clear distinction between SahiKadam guidance and official government services.
- No account required to explore the current guides.
- No remote font loading; typography uses local/system font fallbacks.

### Backend foundation
- FastAPI service with `/health` and versioned `/api/v1` endpoints.
- Shared service identifiers and response fields.
- Explicit service and portal verification states.
- Configurable CORS origins through `SAHIKADAM_CORS_ORIGINS`.
- PostgreSQL initial schema in `database/001_initial_schema.sql`.
- Architecture and Phase 1 acceptance criteria in `docs/PHASE_1_ARCHITECTURE.md`.

The service catalogue is currently seed data in memory. The SQL schema is a reviewed starting point only; database connectivity, migrations, authentication and admin access are not yet wired into the running API.

## Run the frontend

Requirements: Node.js 20+ and npm.

```bash
cd frontend
npm install
npm run dev
```

## Run the backend

Requirements: Python 3.11+.

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
API docs: http://127.0.0.1:8000/docs

## Run backend tests

```bash
cd backend
python -m pytest -q
```

## Important service information

- The e-Passport preparation content is a sample guide and is not yet verified as a complete or current requirements list.
- Service records explicitly carry `verification_status` so unverified information is not presented as authoritative.
- SahiKadam is not a government authority, does not approve applications and does not submit forms on a user's behalf.
- Do not enter real citizenship numbers, passwords, OTPs or other sensitive details into sample tools.

## Other clients

The repository retains the earlier browser extension foundation in `extension/` and Expo / React Native foundation in `apps/mobile/`. They are not yet fully integrated with the Phase 1 API and catalogue. The next implementation step is to connect the shared service catalogue and verification model across clients.

## Phase 1 scope boundaries

Universal form understanding, AI guidance, OCR, automatic form filling, government submissions, user accounts, analytics and production mobile release are later phases. They require separate design, privacy review, portal-specific testing and acceptance criteria.


## Phase 2 — Portal and form detection
- The extension scans the active tab only after a user action.
- Visible standard HTML form controls are detected and categorized heuristically.
- The API exposes a seed portal registry and exact host-resolution endpoint.
- Registry records remain `needs_verification` until independently reviewed.
- Password, OTP and file inputs are excluded; the scanner does not read entered values or submit forms.
- Known limitations include cross-origin iframes, closed shadow DOM, canvas forms and custom controls.

See `docs/PHASE_2_PORTAL_DETECTION.md` for implementation boundaries and acceptance checks.

## Official brand assets
- `branding/sahikadam-logo.svg` — horizontal lockup for website and documents.
- `branding/sahikadam-symbol.svg` — compact mark and extension icon source.
- The same symbol is used by the browser extension icons and popup/side-panel brand header.

## Phase 3 — Universal form understanding
- Shared bilingual field-understanding endpoint: `POST /api/v1/forms/understand`.
- Semantic field groups, simple English/Nepali explanations, confidence indicators and review checks.
- Extension performs local field grouping and explanations, with select choice labels, without reading entered values.
- The engine is heuristic and does not yet understand conditional logic or multi-step workflows.

See `docs/PHASE_3_FORM_UNDERSTANDING.md` for API details, boundaries and acceptance checks.
