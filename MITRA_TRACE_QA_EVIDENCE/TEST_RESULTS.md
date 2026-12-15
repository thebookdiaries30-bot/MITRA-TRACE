# TEST_RESULTS — MITRA–TRACE

All results below are from actually executed commands in this environment on 15 December
2026. Nothing here is aspirational; gaps are listed as gaps.

## Executed this audit

| # | Test case | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|
| T-1 | Security advisor lint | 0 findings | 0 findings (pre- and post-hardening) | PASS | Advisor output, security type |
| T-2 | Security posture inspection | RLS on all tables, owner-scoped policies | 25/25 tables RLS-enabled; owner predicates on all private tables | PASS | Posture report |
| T-3 | Grant hardening migration | Applies cleanly, revokes unused grants | Applied successfully; policies unchanged | PASS | apply_migration success |
| T-4 | `npm run typecheck` | 0 errors | 0 errors | PASS | Terminal output |
| T-5 | `npm run build` | Success | Success — 374.94 kB JS (110.09 kB gzip), 21.98 kB CSS | PASS | Vite output |
| T-6 | `/help` public route | Renders without session | Route defined outside Protected group; Help page has no auth dependency | PASS (static) | src/App.tsx, src/pages/Help.tsx |
| T-7 | Full source scan for secrets in client | No private keys in VITE_ vars | Only URL + anon key referenced | PASS | grep across src/ |
| T-8 | Full source scan for raw HTML injection | No dangerouslySetInnerHTML | 0 occurrences | PASS | grep across src/ |
| T-9 | Deployment secrets audit | Only expected secrets present | 7 platform-managed secrets; AI_PROVIDER/AI_MODEL/AI_API_KEY absent → honest unconfigured | PASS | list_edge_function_secrets |

## Not executed (honest gaps — never reported as passing)

- Interactive click-through of every screen in a live browser (no browser in this
  environment). Register rows remain marked "preview testing pending".
- Two-account cross-user isolation test with real sessions.
- End-to-end AI conversation with a configured provider.
- Voice flows in real browsers (STT/TTS vary by browser).
- Screen-reader accessibility audit; mobile device testing.
- MAER nine-state workflow on controlled test endpoints (UI not yet built).
- Maker Console suppression thresholds (console not yet built).
- Automated test suite (no runner configured yet).
