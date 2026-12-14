# Project memory

## Product intent & audience

- MITRA TRACE: multilingual, accessible, privacy-first mental wellbeing companion web app (Vite + React + Tailwind, lucide-react, `@/` alias).
- Full 57-page source spec + 21-page blueprint; traceability artifacts in `SOURCE_TRACEABILITY.md`, `FEATURE_REGISTER.csv`, `AGENTS.md`, plus ten permanent governance docs (ARCHITECTURE, TECHNICAL_DECISIONS, TEST_STRATEGY, ACCEPTANCE_TEST_RESULTS, KNOWN_LIMITATIONS, CHANGELOG, etc.).
- Users: end users (companion), plus supporters via TRACE-P; Maker Console is an isolated admin surface. Alliance Ring/robot/hardware excluded — no emulators or fake device connections.
- Honest-status policy: placeholders must say "planned, not built"; AI gateway reports missing provider key rather than faking answers; never report untested features as complete.
- Single-project rule: Bolt is the only authorised builder; maintain recoverable history via docs/changelog.

## Brand personality & voice

- Honest, evidence-driven, respectful; no overclaiming.
- Compassionate, individual-respecting tone; reliability prioritised over visual flourish.

## Visual design & UX direction

- Futuristic "AI research platform" design system app-wide: deep midnight navy background, electric blue ambient lighting, cyan interactive highlights, ice blue secondary, white text, soft violet limited accent, subtle silver borders. No harsh neon or excessive gradients.
- Layered atmospheric background (gradients, fine circuit patterns, soft holographic lines, restrained particles) — CSS/lightweight, behind content, not continuous 3D.
- Premium glassmorphism panels, illuminated borders, refined cards, smooth transitions, cyan glow on active controls; animations optional, respect reduced-motion.
- Per-module atmospheres on one design system (dashboard, conversation studio, calm research TRACE-P, evidence workspace SREE, analytical PHL, classroom, reassuring diary, technical Maker Console, secure-controls Privacy, fashion Style Studio).
- MITRA/MIRA characters from official images, navy-and-cyan uniforms preserved; selection stored in profile column.
- Accessibility: reduced-motion mode, low-performance mode, contrast over complex backgrounds, responsive scaling, mobile performance/battery respected.
- Old light-theme classes removed; compatibility theme tokens kept for legacy references.

## Decisions, constraints & rationale

- Stack: Vite-React, Tailwind, lucide-react only; backend with edge-function AI gateway (server-side, key-safe — no keys in client); Bolt Cloud services used for DB/auth/server functions/secrets/hosting. No Supabase migration/replacement; existing Bolt DB sufficient.
- Secrets inventory (complete, code-verified — nothing else referenced): only 7 vars exist. Auto-provisioned, no user action: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public env, read by `src/lib/supabase.ts`), `SUPABASE_URL`, `SUPABASE_ANON_KEY` (auto-injected into edge functions). Optional user-supplied, all in Bolt Secrets only, read by `supabase/functions/mitra-ai`: `AI_PROVIDER`, `AI_API_KEY` (vendor-metered), `AI_MODEL`. No private keys in `VITE_` vars; adding AI secrets requires no code changes.
- Two DB migrations applied: profiles, conversations, messages, long-term memory, wellbeing diary, TRACE-P observations, PHL hypotheses (+revision history), biopsychosocial records, learning goals, practice sessions, reminders, consent grants, CAMCA devices, MAER contacts/events, SREE evidence, knowledge library, MSE records, analytics, audit logs. Inspect/preserve existing data before any DB migration.
- Row-level security on all tables — strict per-user data isolation.
- Architecture: component-per-route with explicit wrappers; Web Speech API types handled via fix; `Profile` re-exported from api module.
- Requirements register: 18+ fields per requirement; statuses from defined set; RELEASE APPROVED requires 11-point evidence gate. Verification ritual after each major stage (build, tests, preview click-through, console/network, responsive, defect fixes, register update).
- Staged roadmap A–K; Stages A–D complete; Stage E complete: eight live DB-connected screens — TRACE-P check-ins, PHL ledger (review-state machine + revisions), SREE evidence repository, MSE education (honest empty library pending clinical review), biopsychosocial workspace, learning goals, social-confidence practice (plan/reflect/rate, no scoring), reminders.
- Auth: email sign-in/registration via data layer + auth context; credentials never stored in repo/memory.
- Big work items may exceed one message; pattern is to leave runnable builds with truthful placeholders. Read-only inspections done on request before changes.

## Open questions & assumptions

- No AI provider secrets added yet — gateway deployed, honest "not configured" state; user may supply the three AI secrets when ready.
- Device integrations (CAMCA) limited to genuinely supported/credentialed connections; per-device scope unconfirmed.
- Remaining truthful placeholders: Reports, Devices, Emergency Centre, Language, Privacy, Settings, Help, Maker Console, Problem Explorer, Style Studio.
- Stage E screens build cleanly but not yet click-tested in live preview — immediate next step; register rows marked "preview testing pending".
- Professional clinical review, external credentials, live research evaluation evidence required before full release.
- Formal test execution evidence not yet captured; per-stage testing planned (unit → accessibility → recovery).