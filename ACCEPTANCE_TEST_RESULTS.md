# ACCEPTANCE_TEST_RESULTS.md — MITRA–TRACE

All results recorded from actually executed checks. Nothing here is aspirational.
Environment: Bolt cloud sandbox, Linux, Vite 7, React 18. Last updated 15 December 2026.

## Executed this audit (15 December 2026)

| Date | Check | Result | Evidence |
|------|-------|--------|----------|
| 2026-12-15 | Security advisor lint | PASS — 0 findings | Advisor output |
| 2026-12-15 | Security posture inspection | PASS — 25/25 tables RLS-enabled, owner-scoped policies | Posture report |
| 2026-12-15 | Migration `harden_grants_least_privilege` | PASS — unused anon grants revoked; append-only tables made insert/select-only for authenticated | apply_migration success |
| 2026-12-15 | `npm run typecheck` | PASS (0 errors) | Terminal output |
| 2026-12-15 | `npm run build` | PASS — 374.94 kB JS (110.09 kB gzip), 21.98 kB CSS | Vite output |
| 2026-12-15 | Secret exposure scan | PASS — no private keys client-side | grep across src/ |
| 2026-12-15 | HTML injection scan | PASS — no dangerouslySetInnerHTML | grep across src/ |
| 2026-12-15 | Help route repair | VERIFIED statically — public route outside Protected group | src/App.tsx, src/pages/Help.tsx |
| 2026-12-15 | AI credentials audit (Stage G) | NOT CONFIGURED — no AI secrets have ever existed; verified live, not assumed | list_edge_function_secrets |
| 2026-12-15 | Consent enforcement for chat saving | IMPLEMENTED — save-off produces no writes | api.ts + Chat.tsx |
| 2026-12-15 | Chat stop/retry/MIRA identity | IMPLEMENTED — verified by typecheck + build; live behavioural test pending | Chat.tsx |

## Executed

| Date | Check | Result | Evidence |
|------|-------|--------|----------|
| 2026-12-14 | `npm run typecheck` (app project) | PASS (0 errors) | Terminal output after final edit |
| 2026-12-14 | `npm run build` | PASS — bundle ~343 kB JS (103 kB gzip), 21.7 kB CSS | Vite output |
| 2026-12-14 | Migration `foundation_schema` applied | PASS — 12 tables + RLS + owner policies + grants | apply_migration success |
| 2026-12-14 | Migration `governance_schema` applied | PASS — 13 tables + RLS + policies + grants | apply_migration success |
| 2026-12-14 | Migration `profiles_character_id` applied | PASS — additive column | apply_migration success |
| 2026-12-14 | Edge function `mitra-ai` deployed | PASS — JWT-verified, CORS-complete | deploy tool success |
| 2026-12-14 | Deployment secrets audit | `AI_PROVIDER` / `AI_MODEL` / `AI_API_KEY` NOT configured → chat truthfully reports unconfigured | list_edge_function_secrets (empty) |
| 2026-12-14 | Spec extraction verified | 57-page spec + blueprint extracted; duplicate copy confirmed byte-identical | pdftotext + diff |
| 2026-12-14 | Theme regression sweep | No legacy light-theme (`dark:`) classes remain in any source file | grep across src/ |

## Executed with findings

| Date | Check | Result | Finding |
|------|-------|--------|---------|
| 2026-12-14 | First `foundation_schema` apply | FAILED then fixed | Drafting typo in final table; reapplied corrected SQL under same filename |

## Not yet executed (honest gaps)

- Interactive preview testing of each screen (requires running preview; to be executed
  screen by screen as features are completed).

## Stage G — 15 December 2026 (AI conversation hardening + consent enforcement)

| Check | Result | Evidence |
|-------|--------|----------|
| Diagnostics triage ("Settings import missing") | FALSE ALARM — all 27 pages exist, typecheck clean; stale dev-server snapshot | ls src/pages + typecheck output |
| AI provider credentials audit | NOT CONFIGURED — secrets list has only platform-managed Supabase vars; no AI_PROVIDER/AI_MODEL/AI_API_KEY has ever been supplied | list_edge_function_secrets |
| `npm run typecheck` | PASS (0 errors) | Terminal output |
| `npm run build` | PASS — 416.6 kB JS (119 kB gzip), 22.4 kB CSS | Vite output |
| Chat: stop-generation control | IMPLEMENTED — AbortController wired to a Stop button while streaming | Chat.tsx |
| Chat: retry after failure | IMPLEMENTED — failed exchange is remembered; Retry banner re-sends it | Chat.tsx |
| Chat: MIRA identity | IMPLEMENTED — dedicated system prompt; character switch starts fresh conversation; saved conversations keep their original character | Chat.tsx |
| Consent enforcement: conversation saving | IMPLEMENTED — saving off ⇒ conversation created with save_enabled=false, messages return null and are NOT written; banner explains; analytics event suppressed | api.ts addMessage + Chat.tsx |
| Interactive preview testing | STILL NOT EXECUTED — recorded as gap | — |

## Stage F — 15 December 2026 (all remaining screens built; placeholder page retired)

| Check | Result | Evidence |
|-------|--------|----------|
| `npm run typecheck` | PASS after fixing one missing type import in Knowledge page | Terminal output |
| `npm run build` | PASS — 412.54 kB JS (118.01 kB gzip), 22.41 kB CSS | Vite output |
| 11 screens routed (replacing all remaining placeholders) | DONE — /devices, /emergency, /privacy, /settings, /language, /reports, /problem-explorer, /knowledge, /maker, /style-studio (Help was public in 0.3.1) | src/App.tsx |
| Placeholder page retired | DONE — no route uses it; file deleted | grep: zero Placeholder references |
| Interactive CRUD testing in the running preview | NOT YET DONE — recorded as gap, not claimed as pass | — |

## Stage E — 2026-12-14 (TRACE-P, PHL, SREE, MSE education, biopsychosocial, learning, social practice, reminders)

| Check | Result | Evidence |
|-------|--------|----------|
| `npm run typecheck` | PASS (0 errors) after fixing a missing import and a null-vs-string select value in SocialPractice | Terminal output |
| `npm run build` | PASS — 372 kB JS (109 kB gzip), 22 kB CSS | Vite output |
| 8 new screens routed (replacing placeholders) | DONE — /trace-p, /phl, /sree, /mse, /biopsychosocial, /learning, /social-practice, /reminders | src/App.tsx |
| Register updated | DONE — 11 rows moved from NOT STARTED to IMPLEMENTED with honest "preview testing pending" note | FEATURE_REGISTER.csv |
| Interactive CRUD testing in the running preview | NOT YET DONE — recorded as gap, not claimed as pass | — |

## Not yet executed (carried forward)

- RLS cross-user isolation test with two real accounts.
- Voice flows in a real browser (STT/TTS behaviour varies by browser).
- AI conversation end-to-end with a configured provider.
- Accessibility audit with screen reader.
- Maker Console analytics with suppression thresholds (page not yet built).
- Unit and integration test suites (no test runner configured yet — recorded as a gap,
  not as passing).
