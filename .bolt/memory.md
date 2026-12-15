# Project memory

## Product intent & audience

- MITRA TRACE: multilingual, accessible, privacy-first mental wellbeing companion web app (Vite + React + Tailwind, lucide-react, `@/` alias).
- Full 57-page source spec + 21-page blueprint; traceability artifacts in `SOURCE_TRACEABILITY.md`, `FEATURE_REGISTER.csv`, `AGENTS.md`, plus permanent governance docs (ARCHITECTURE, TECHNICAL_DECISIONS, TEST_STRATEGY, CHANGELOG, etc.).
- Users: end users (companion), supporters via TRACE-P; Maker Console is an isolated admin surface. Alliance Ring/robot/hardware excluded — no emulators or fake device connections.
- Honest-status policy: placeholders say "planned, not built"; AI gateway reports missing provider key rather than faking answers; never report untested features as complete. "Correctness before appearance. Evidence before claims."
- Single-project rule: Bolt is the only authorised builder; maintain recoverable history via docs/changelog.
- Active mandate: full QA programme — Inspect → Register → Prioritise → Repair → Integrate → Test → Re-test → Document → Verify Deployment — producing `MITRA_TRACE_QA_EVIDENCE/`. Final acceptance requires build success, auth, data isolation, real provider AI, preserved TRACE-P/PHL relationships, server-side permission enforcement, verified mobile+desktop journeys, and tested code matching deployment.

## Brand personality & voice

- Honest, evidence-driven, respectful; no overclaiming; no clinical-effectiveness claims.
- Compassionate, individual-respecting tone; reliability prioritised over visual flourish.

## Visual design & UX direction

- Futuristic "AI research platform" design system: deep midnight navy background, electric blue ambient lighting, cyan interactive highlights, ice blue secondary, white text, soft violet limited accent, subtle silver borders. No harsh neon or excessive gradients.
- Layered atmospheric background (gradients, circuit patterns, soft holographic lines, restrained particles) — CSS/lightweight, behind content.
- Premium glassmorphism panels, illuminated borders, cyan glow on active controls; animations optional, respect reduced-motion.
- Per-module atmospheres on one design system (dashboard, conversation studio, TRACE-P, SREE, PHL, classroom, diary, Maker Console, Privacy, Style Studio).
- MITRA/MIRA characters from official images, navy-and-cyan uniforms preserved; selection stored in profile column.
- Accessibility under audit: reduced-motion, contrast, text scaling, captions, screen-reader labels, keyboard operation, responsive layouts.
- Existing design system must not be redesigned without need; consistency required in typography, spacing, borders, buttons, cards, interactions. No dead controls, overlaps, clipped text, or broken navigation; every button/link works or explains unavailability. Never sacrifice accessibility/performance for animation.
- Old light-theme classes removed; compatibility theme tokens kept for legacy references.

## Decisions, constraints & rationale

- Stack: Vite-React, Tailwind, lucide-react only; backend with edge-function AI gateway (server-side, key-safe); Bolt Cloud services for DB/auth/server functions/secrets/hosting. No Supabase migration.
- Secrets inventory (code-verified): auto-provisioned `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`. Optional user-supplied Bolt Secrets read by `supabase/functions/mitra-ai`: `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`. No private keys in `VITE_` vars.
- **AI credential sweep concluded (exhaustive):** searched `.env` (only auto-provisioned Supabase values), Bolt config, all source/server code, docs/PDFs, under all provider names (OpenAI, Anthropic, Gemini, Groq, Mistral, DeepSeek, OpenRouter, etc.). No AI provider credentials, alternative variable names, or hidden mappings exist — the three AI secrets were never supplied. Gateway is fully built and goes live with zero code changes once secrets are added. Inventing a provider/model/key or faking a test violates project rules.
- Two DB migrations applied (profiles, conversations, messages, long-term memory, diary, TRACE-P observations, PHL hypotheses, biopsychosocial, learning goals, practice sessions, reminders, consent grants, CAMCA devices, MAER contacts/events, SREE evidence, knowledge library, MSE records, analytics, audit logs); a third revoked unused `anon` grants (least privilege). Inspect/preserve data before any migration; never destructive without backup + rollback plan.
- RLS on all 25 tables, owner-scoped; security linter zero findings. No account-existence leaks; no secret touches the browser; no raw-HTML injection points.
- Architecture: component-per-route with explicit wrappers; Web Speech API types via fix; `Profile` re-exported from api module.
- Requirements register: 18+ fields per requirement; RELEASE APPROVED requires 11-point evidence gate. Verification ritual after each major stage.
- Staged roadmap A–K; Stages A–D complete; Stage E complete (TRACE-P check-ins, PHL ledger review-state machine, SREE evidence, MSE education, biopsychosocial, learning goals, social-confidence practice, reminders).
- Auth: email sign-in/registration via data layer + auth context; credentials never stored in repo/memory.
- QA: prior cycle fixed Help link defect (now a real public page); evidence package in `MITRA_TRACE_QA_EVIDENCE/`.
- Latest pass — all remaining placeholder screens replaced with real, DB-connected pages; placeholder component retired; typecheck and production build pass:
  - Connected Devices: inventory + event log; pairing/blood-pressure readings state unavailability honestly.
  - MAER Emergency Centre: trusted contacts + full nine-state workflow (REQUESTED→DELIVERY-CONFIRMED/FAILED/CANCELLED/UNKNOWN) with status history; events test-only, no real sending (no messaging integration).
  - Privacy & Security: per-purpose consent ledger (conversation saving, memory, diary, check-ins, microphone, analytics) with grant/revoke timestamps.
  - Settings: conversation style, language, reduced-motion, contrast, captions, history/memory switches — instant profile persistence.
  - Language & Culture: language selection + capability matrix (works now vs. waits on AI provider) + no-profiling statement (accent/name/location).
  - Reports: activity counts and recent activity, labelled as counts not wellbeing measures; empty days = "no record".
  - Problem Explorer: structured problem breakdowns feeding TRACE-P check-ins, linked to hypotheses.
  - Knowledge Library: read-only, stays empty until qualified clinical review passes content.
  - Maker Console: own-installation aggregates only; cross-user analytics require non-existent server-side maker role.
  - Style Studio: accent personalisation + official artwork; garment recolouring refused until real assets exist.
- Testing mandate: automated suite (unit/integration/API/DB/E2E via Playwright, accessibility, security, performance, regression) on 20 defined journeys plus edge cases (network loss, provider outage, expired sessions, duplicates, refresh, mobile). Never invent test results. Big work may exceed one message; leave runnable builds with truthful placeholders.
- API key must stay server-side always: never in frontend JS, network responses, localStorage, public env vars, git, or logs. Request validation, authorization, and rate limiting required on the AI path. User asked for AI integration verification checklist (config detection, auth, model selection, real response, DB persistence, reopen, MITRA+MIRA, invalid-credential error) — blocked pending secrets.

## Open questions & assumptions

- No AI provider secrets exist anywhere in the project — confirmed by exhaustive sweep. User may believe credentials were previously supplied; they were not. Next step: user adds `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY` as Bolt Secrets (ask for exact secret names, never values), then run the full integration test to verify a real model response.
- Prior turn ran out of free tokens mid-i…