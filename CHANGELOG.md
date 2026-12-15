# CHANGELOG.md — MITRA–TRACE / CulturaMind

## 0.5.0 — 2026-12-15

### Fixed
- Triage of reported "missing Settings import" — false alarm (stale dev-server snapshot);
  all pages exist and typecheck is clean.
- Conversation saving is now consent-enforced: with saving off, conversations are created
  unsaved and messages are never written (previously the toggle was cosmetic).
- Failed AI exchanges now offer a Retry instead of silently losing the message.
- Stop control aborts an in-flight AI request.
- MIRA is a real second identity with her own system prompt; switching characters starts
  a fresh conversation and saved conversations remember which character they used.

### Honest status
- No AI provider credentials have ever been supplied for this project (verified against
  the deployment secrets list). Live AI responses remain BLOCKED on the owner adding
  AI_PROVIDER, AI_MODEL, AI_API_KEY — never fabricated.

## 0.4.0 — 2026-12-15

### Added
- All remaining screens, replacing every placeholder — the whole navigation now leads to
  a real page:
  Devices (inventory with honest NOT-SUPPORTED messaging for pairing/BP), MAER Emergency
  Centre (trusted contacts + nine-state test-only workflow with status history), Privacy
  and Security (per-purpose consent grant/revoke ledger), Settings (style, language,
  accessibility, data controls), Language and Culture (with honest capability matrix),
  Reports (activity summaries labelled as counts, not wellbeing measures), Problem
  Explorer (feeds TRACE-P), Knowledge Library (read-only, review-status labelled), Maker
  Console (own-installation aggregates only; cross-user analytics honestly unavailable),
  Style Studio (accent preference + official artwork; no fake garment recolouring).

### Removed
- The placeholder page component — no route needs it.

### Verified
- Typecheck and production build pass. Register rows for CAMCA-01, MAER-01, MSPTA-01 and
  MAKER-01 updated with honest partial/implemented status.

## 0.3.1 — 2026-12-15 (audit and repair pass)

### Fixed
- Help and Support was unreachable when signed out (the sign-in screen's link led back to
  sign-in). Help is now a real public page with substantive content; the signed-in sidebar
  link still works.
- Database grants tightened to least privilege: the signed-out role's unused grants were
  revoked on all 25 tables, and unused write grants removed from five append-only tables.
  No policy or data was changed.

### Added
- `MITRA_TRACE_QA_EVIDENCE/` package: PROJECT_AUDIT, SECURITY_REVIEW, TEST_RESULTS,
  AI_PROVIDER_STATUS, KNOWN_LIMITATIONS (audit copies).

### Verified
- Security advisor: 0 findings. RLS owner-scoping confirmed on all 25 tables.
- Typecheck and production build pass.

## 0.3.0 — 2026-12-14

### Added
- Stage E feature screens on the live data layer, replacing truthful placeholders:
  TRACE-P check-ins, Psychological Hypothesis Ledger (review states + revision history),
  SREE evidence repository (provenance + uncertainty fields), MITRA-MSE education
  (honest empty library pending clinical review), biopsychosocial workspace (four
  dimensions), adaptive learning goals, social-confidence practice (plan/reflect/rate,
  no scoring), and reminders.
- Permanent governance docs: ARCHITECTURE.md, TECHNICAL_DECISIONS.md, TEST_STRATEGY.md,
  ACCEPTANCE_TEST_RESULTS.md, KNOWN_LIMITATIONS.md, CHANGELOG.md.

### Fixed
- Missing icon import and a select value typing error in the social practice page
  (caught by typecheck before any claim of completion).

## 0.2.0 — 2026-12-14

### Added
- Requirements reconciliation: read full 57-page spec (incl. Sections 29–31) + blueprint;
  `AGENTS.md`, `SOURCE_TRACEABILITY.md`, `PRODUCT_REQUIREMENTS.md`, `FEATURE_REGISTER.csv`.
- Database: foundation migration (profiles, conversations, messages, long-term memory,
  wellbeing diary, observations, hypotheses + revisions, biopsychosocial, learning goals,
  practice sessions, reminders) and governance migration (consent grants, CAMCA devices +
  events, MAER contacts + emergency events, SREE evidence, knowledge library, MSE records,
  analytics + audit events, study enrolment/responses, support evaluations) — all with
  owner-scoped RLS and minimal grants.
- Auth: email sign-in/registration with session context and profile bootstrap.
- App shell: 25-area navigation, skip link, AI-disclosure banner, protected routes.
- MITRA AI chat with server-side edge-function gateway (honest unconfigured state).
- Voice conversation with visible listening states, editable transcript, denied/unsupported
  fallbacks.
- Character selection (MITRA/MIRA/no-character) persisted to profile.
- Conversation history (search/archive/delete) and personal memory (approve/delete,
  enable/disable).
- Wellbeing diary (create/edit/delete, tags, context).
- Truthful placeholders for planned-but-unbuilt screens.

### Changed
- Applied Futuristic Visual Experience addendum: navy/electric-blue/cyan design system,
  CSS-only ambient backdrop, glassmorphism panels, reduced-motion support.

### Security
- All authorization server-side via RLS; no secrets in client code; edge function
  verifies JWT on every call.
