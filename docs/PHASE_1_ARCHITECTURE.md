# SahiKadam — Phase 1 foundation

## Product principles
- One clear primary action per screen.
- Keep the public experience useful without requiring an account.
- Use plain Nepali and English; avoid technical wording in citizen-facing screens.
- Separate guidance from official government actions.
- Never label a portal or requirement verified until its source has been checked.
- Do not collect sensitive personal information unless a later feature has a documented need, consent flow and retention policy.

## Application structure

- `frontend/`: React + TypeScript public web experience.
- `backend/`: FastAPI HTTP API and validation contracts.
- `extension/`: Manifest V3 browser assistant (existing foundation).
- `apps/mobile/`: Expo / React Native mobile foundation (existing foundation).
- `database/`: PostgreSQL schema baseline.
- `docs/`: architecture and implementation notes.

## Core backend resources

- `services`: bilingual service metadata, status and official source.
- `service_categories`: ordered bilingual categories.
- `government_portals`: hostnames, official URLs and verification evidence.

The current API catalogue is seed data. PostgreSQL connectivity, migrations, repository layer, authentication and admin permissions are intentionally not enabled yet. They should be introduced only with environment-specific secrets, migrations and tests.

## API baseline

- `GET /health`
- `GET /api/v1/services`
- `GET /api/v1/services/{service_id}`
- `POST /api/v1/validate/name`

API responses use the same service identifiers and field names as the frontend catalogue.

## Phase 1 acceptance criteria

1. The public website is responsive and keyboard navigable.
2. Primary navigation is limited to Services, How it works and About.
3. Each page has a clear heading and a single obvious next step.
4. Nepali / English switching works across the public experience.
5. The API has stable health and service endpoints with consistent IDs.
6. Service and portal verification status is explicit.
7. No user account or sensitive personal-data collection is required for the current MVP.
8. Backend tests and production frontend build pass.

## Not in Phase 1

Universal website scanning, AI form interpretation, OCR, automatic form filling, government submission, user accounts, analytics, payment handling and production mobile release. These belong to later phases and require separate threat modelling and acceptance tests.


Phase 2 adds an on-demand browser scanner and a seed portal registry. See PHASE_2_PORTAL_DETECTION.md.
