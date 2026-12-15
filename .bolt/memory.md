# Project memory

## Product intent & audience

- MITRA TRACE: multilingual, accessible, privacy-first mental wellbeing companion web app (Vite + React + Tailwind, lucide-react, `@/` alias).
- Full 57-page source spec + 21-page blueprint; traceability artifacts in `SOURCE_TRACEABILITY.md`, `FEATURE_REGISTER.csv`, `AGENTS.md`, plus permanent governance docs (ARCHITECTURE, TECHNICAL_DECISIONS, TEST_STRATEGY, CHANGELOG, etc.).
- Users: end users (companion), supporters via TRACE-P; Maker Console is an isolated admin surface. Alliance Ring/robot/hardware excluded — no emulators or fake device connections.
- Honest-status policy: placeholders say "planned, not built"; AI gateway reports missing provider key rather than faking answers; never report untested features as complete. "Correctness before appearance. Evidence before claims."
- Single-project rule: Bolt is the only authorised builder; maintain recoverable history via docs/changelog.
- Active mandate: full QA programme — Inspect → Register → Prioritise → Repair → Integrate → Test → Re-test → Document → Verify Deployment — producing `MITRA_TRACE_QA_EVIDENCE/` package (audit, feature/defect registers, test plan/results, security/privacy/AI-provider/accessibility/performance reviews, release notes, demo guide). Final acceptance requires build success, auth, data isolation, real provider AI, preserved TRACE-P/PHL relationships, server-side permission enforcement, verified mobile+desktop journeys, and tested code matching deployment.

## Brand personality & voice

- Honest, evidence-driven, respectful; no overclaiming; no clinical-effectiveness claims.
- Compassionate, individual-respecting tone; reliability prioritised over visual flourish.

## Visual design & UX direction

- Futuristic "AI research platform" design system: deep midnight navy background, electric blue ambient lighting, cyan interactive highlights, ice blue secondary, white text, soft violet limited accent, subtle silver borders. No harsh neon or excessive gradients.
- Layered atmospheric background (gradients, circuit patterns, soft holographic lines, restrained particles) — CSS/lightweight, behind content.
- Premium glassmorphism panels, illuminated borders, cyan glow on active controls; animations optional, respect reduced-motion.
- Per-module atmospheres on one design system (dashboard, conversation studio, TRACE-P, SREE, PHL, classroom, diary, Maker Console, Privacy, Style Studio).
- MITRA/MIRA characters from official images, navy-and-cyan uniforms preserved; selection stored in profile column.
- Accessibility requirements under audit: reduced-motion, contrast, text scaling, captions, screen-reader labels, keyboard operation, responsive layouts.
- Existing design system must not be redesigned without need; consistency required in typography, spacing, borders, buttons, cards, interactions. No dead controls, overlaps, clipped text, or broken navigation; every button/link works or explains unavailability. Never sacrifice accessibility/performance for animation.
- Old light-theme classes removed; compatibility theme tokens kept for legacy references.

## Decisions, constraints & rationale

- Stack: Vite-React, Tailwind, lucide-react only; backend with edge-function AI gateway (server-side, key-safe); Bolt Cloud services for DB/auth/server functions/secrets/hosting. No Supabase migration; existing Bolt DB sufficient.
- Secrets inventory (code-verified — nothing else exists): auto-provisioned `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`. Optional user-supplied, Bolt Secrets only, read by `supabase/functions/mitra-ai`: `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`. No private keys in `VITE_` vars.
- Two DB migrations applied covering profiles, conversations, messages, long-term memory, wellbeing diary, TRACE-P observations, PHL hypotheses (+revisions), biopsychosocial, learning goals, practice sessions, reminders, consent grants, CAMCA devices, MAER contacts/events, SREE evidence, knowledge library, MSE records, analytics, audit logs. A third tightening migration revoked unused `anon` role grants (least privilege; RLS already blocked all access). Inspect/preserve data before any migration; never destructive without backup + rollback plan.
- RLS on all 25 tables, owner-scoped; security linter reports zero findings. No account-existence leaks in sign-in errors; no secret touches the browser; no raw-HTML injection points.
- Architecture: component-per-route with explicit wrappers; Web Speech API types handled via fix; `Profile` re-exported from api module.
- Requirements register: 18+ fields per requirement; RELEASE APPROVED requires 11-point evidence gate. Verification ritual after each major stage (build, tests, preview click-through, console/network, responsive, defect fixes, register update).
- Staged roadmap A–K; Stages A–D complete; Stage E complete (eight live DB-connected screens: TRACE-P check-ins, PHL ledger with review-state machine, SREE evidence, MSE education, biopsychosocial, learning goals, social-confidence practice, reminders).
- Auth: email sign-in/registration via data layer + auth context; credentials never stored in repo/memory.
- QA progress (first inspect→repair→verify cycle done): fixed confirmed defect — sign-in screen's Help link led back to sign-in because `/help` was protected; Help is now a real public page (getting started, how AI works, voice, privacy, accessibility, honest limitations) while sidebar link still works signed in. Evidence package created in `MITRA_TRACE_QA_EVIDENCE/` (audit, security review, test results, AI provider status, known limitations); root test log and changelog updated.
- Testing mandate: automated suite (unit/integration/API/DB/E2E via Playwright, accessibility, security, performance, regression) on 20 defined user journeys plus edge cases (network loss, provider outage, expired sessions, duplicates, refresh, mobile). Never invent test results; executed ≠ written. Big work may exceed one message; leave runnable builds with truthful placeholders. Read-only inspections done on request before changes.

## Open questions & assumptions

- No AI provider secrets added yet — gateway deployed, honest "not configured" state; user may supply the three AI secrets when ready (ask for exact secret names, never values in conversation).
- Automated browser click-through of every screen not yet run in this environment — recorded as pending, not passed.
- Remaining truthful placeholders: Reports, Devices, Emergency Centre, Language, Privacy, Settings, Maker Console, Problem Explorer, Style Studio, Knowledge Library detail.
- Password recovery and rate limiting not built yet.
- Stage E screens build cleanly but click-testing in live preview is the immediate next step; register rows marked "preview testing pending".
- Device integrations (CAMCA) limited to genuinely supported/credentialed connections; per-device scope unconfirmed; compatible blood-pressure device external blocker.
- Professional clinical review, ethics approval, and live research evaluation evidence required before full release.
- Formal test execution evidence not yet captured; per-stage testing planned (unit → accessibility → recovery).