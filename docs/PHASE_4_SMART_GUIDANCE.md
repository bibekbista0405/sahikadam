# Phase 4 — Smart Guidance Engine and Extension UX

## Extension experience redesign
- Simplified the extension into three predictable stages: check this page, understand the form, and review a checklist.
- Replaced tiny text and compact controls with larger typography, 48–52 px primary actions, clear spacing, and stronger contrast.
- Reduced decorative elements and removed redundant microcopy from the visual hierarchy.
- Added clearer keyboard focus states, semantic navigation labels, responsive narrow-panel layout, and reduced-motion support.
- The supplied original `sahikadam-logo.svg` is copied byte-for-byte into the extension and used in the header. No artwork or SVG paths are modified.

## Guidance engine
`POST /api/v1/guidance/next` accepts only field metadata: IDs, labels, control kinds, required flags, and visible option labels. It returns bilingual explanations, context-specific checks, confidence, and a next-step reminder. It does not accept entered values.

The extension currently renders local contextual guidance so it remains usable without a configured backend URL. The API is available for later connected deployments.

## Safety and limitations
- Guidance is general assistance, not official instruction, approval, or legal advice.
- It does not autofill, submit, or read entered answers.
- Conditional logic and multi-page dependencies are not fully inferred.
- Keyword-based guidance can be uncertain; confidence is returned where possible.
- Live testing against government portals and Chrome/Edge accessibility testing remain necessary.
