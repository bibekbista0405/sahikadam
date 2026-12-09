# SahiKadam Browser Extension 0.4.0

Load this folder as an unpacked extension from `chrome://extensions` with Developer mode enabled.

## What it does
- Opens a simple side panel on user action.
- Scans visible standard HTML form controls in the current tab.
- Classifies a page using basic text heuristics.
- Shows a `.gov.np` hostname pattern as a signal only, never as proof of official status.

## Permissions
Uses `activeTab` and `scripting` for on-demand inspection; no broad host permission is requested.

## Privacy and safety
Does not read input values, passwords, OTPs or file contents. Does not autofill or submit forms.

## Limitations
Top-level DOM only. Cross-origin iframes, closed shadow roots, canvas forms and some custom controls may be missed. Service classification is heuristic.

## Phase 3 form understanding
- Groups detected fields by likely meaning (identity, contact, dates, documents, name, location, purpose and other).
- Provides bilingual explanations and confidence labels.
- For select controls, reads visible choice labels only; it never reads the selected value or typed content.
- Explanations are heuristic and do not infer conditional fields or multi-page state.


## Phase 4 UX and guidance
The extension now uses a simplified three-step experience with larger controls, clearer typography, improved keyboard focus, and the original supplied logo. See `../docs/PHASE_4_SMART_GUIDANCE.md`. The backend guidance endpoint is `POST /api/v1/guidance/next`.
