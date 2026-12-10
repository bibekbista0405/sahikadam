# Phase 2 — Portal and Form Detection

## Implemented
- On-demand inspection of the active tab after the user clicks the extension action.
- Visible HTML input, select, textarea and ARIA combobox discovery.
- Field label, type, required and disabled metadata extraction.
- Service category heuristics based on page headings, title and labels.
- Portal registry API (`GET /api/v1/portals`) and host resolution (`GET /api/v1/portals/resolve?host=...`).
- Registry entries are seeded as `needs_verification`; no portal is promoted to verified by domain suffix alone.
- Detection metadata for iframes and likely CAPTCHA widgets.
- Official logo and extension icons.

## Privacy boundary
The scanner does not read field values, passwords, OTPs or file contents. It does not fill or submit forms. Inspection runs only after a user action on the active tab.

## Known limitations
- Detection is heuristic and currently inspects the top-level document.
- Cross-origin iframe contents, closed shadow roots, canvas-rendered forms and unusual custom controls may not be detected.
- CAPTCHA presence detection is indicative, not authoritative.
- The portal registry is seed data in memory. It is not yet backed by PostgreSQL or an admin verification workflow.
- A `.gov.np` domain pattern is a signal only; it does not establish that a specific page is safe or officially endorsed.
- Portal-specific adapters and live-site compatibility testing remain necessary.

## Acceptance checks
- The extension scans only after the user requests it.
- Password, OTP and file fields are excluded from returned field metadata.
- Unknown domains are not described as verified.
- Portal lookup returns 404 for domains absent from the registry.
