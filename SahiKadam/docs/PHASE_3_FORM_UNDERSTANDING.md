# Phase 3 — Universal Form Understanding Engine

## Implemented in this release
- Added `POST /api/v1/forms/understand`, a shared deterministic understanding endpoint.
- Accepts only field metadata (id, visible label, control kind, required/disabled flags, and optional select choice labels). It does not accept entered values.
- Groups recognizable fields into identity, contact, dates, supporting documents, name, location, application purpose, and other information.
- Returns bilingual English/Nepali explanations, suggested review checks, confidence labels, and limitations.
- Extension scan now extracts safe select option labels and adds local bilingual semantic grouping/explanations so its basic guidance works without a backend connection.
- Extension guide displays semantic groups, confidence and choice labels when present.
- Replaced the previous refined logo assets with the exact SVG supplied by the user. No logo artwork, proportions, colors or typography were redesigned.

## API
`POST /api/v1/forms/understand`

Example request:
```json
{
  "language": "en",
  "page_title": "Sample application",
  "category": "general",
  "fields": [
    {"id": 0, "label": "Full name", "kind": "text", "required": true},
    {"id": 1, "label": "District", "kind": "dropdown", "options": ["Kathmandu", "Lalitpur"]}
  ]
}
```

## Boundaries and known limitations
- This release uses conservative keyword rules, not an LLM or official portal-specific schema.
- Field labels may be absent, misleading, duplicated or in a language not covered by the rules.
- Select option text is metadata and may contain unexpected personal or sensitive text on poorly designed sites; the extension limits it to 30 options per select and 110 characters per option.
- Conditional dependencies, multi-step form state, repeated sections, validation rules and cross-frame forms are not inferred yet.
- The API endpoint is stateless and does not persist submitted metadata.
- The extension's local explanation path is independent from the API endpoint; API-backed synchronization is a later integration task.
- The explanation is guidance, not legal or official instruction. Always follow the portal's own instructions.

## Acceptance checks
- Entered values are never read or transmitted by the extension scanner.
- Password, OTP and file controls remain excluded.
- Each detected field receives a semantic group and bilingual explanation.
- Unknown field labels receive a low/medium-confidence generic explanation.
- API validates request size and returns structured field groups.
