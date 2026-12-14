# TEST_STRATEGY.md — MITRA–TRACE

## Principles

- No feature is reported complete without executed evidence.
- Every stage of the roadmap (A–K) carries its own verification, not just the end.
- Test the running application, not only types and builds.

## Levels

1. **Static** — `npm run typecheck` (app tsconfig) must pass before any claim of done.
2. **Build** — `npm run build` must succeed; bundle size monitored.
3. **Data integrity** — RLS verified via security posture review after each migration:
   every table owner-scoped, no `USING (true)` on private data, grants minimal.
4. **Functional (manual, in preview)** — per-feature checklists executed against the
   running app: registration, sign-in/out, conversation flow, memory CRUD, diary CRUD,
   history archive/delete, character selection persistence, voice states and fallbacks.
5. **Honesty checks** — every unavailable/blocked/simulated feature displays its truthful
   state; no dead buttons; no fabricated AI output.
6. **Accessibility** — keyboard navigation, visible focus, skip link, labels on all
   inputs, reduced-motion honoured, contrast per design tokens.
7. **Security (ongoing)** — AI threat model checks: no secrets client-side, edge function
   auth enforced, RLS cross-user isolation, retrieved content treated as untrusted.
8. **Recovery** — sign-out clears state; invalid sessions handled; deletion cascades
   verified.

## Evidence

Results are recorded in `ACCEPTANCE_TEST_RESULTS.md` with date, environment and actual
outcome. Not-yet-executed suites are listed there as gaps, never as passes.
