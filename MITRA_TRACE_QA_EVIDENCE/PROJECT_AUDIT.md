# PROJECT AUDIT — MITRA–TRACE / CulturaMind

Audit date: 15 December 2026. Auditor: Bolt (sole authorised builder), per the Antigravity
Master Prompt. Repository inspected directly, not via the public deployment.

## 1. What was inspected

| Area | Finding |
|---|---|
| Source structure | Vite + React 18 + TypeScript, single SPA, 18 route files + shared UI kit, data layer, auth context. Clean, no dead routes. |
| Entry points / routing | `src/main.tsx` → `src/App.tsx`. All 26 routes defined; protected wrapper enforces sign-in for all except `/signin` and now `/help`. |
| Components / forms | Diary, TraceP, Phl, Sree, Biopsychosocial, Learning, SocialPractice, Reminders, Memory, History, Characters, Chat, Voice, SignIn — all with labelled inputs, error and empty states. |
| Backend functions | One edge function `mitra-ai`, deployed, JWT-verified, CORS-complete, honest unconfigured state. |
| Database | 25 tables, RLS enabled on all, owner-scoped select/insert/update/delete policies verified via platform security posture report. Security advisor: 0 findings (pre-audit). |
| Auth/session | Email/password via Supabase Auth; session persistence, sign-out, protected routes; no plaintext passwords; `onAuthStateChange` deadlock-safe. |
| AI integration | Chat → server-side gateway only; key never in browser; honest "unconfigured" state; provider errors surfaced as 502 with generic message. |
| Voice | Web Speech API with denied/unsupported states, editable transcript, no fabricated wake-word claims. |
| Memory/history | Separate systems: conversations (per-conversation save toggle) vs long-term memories (approve/enable/disable). |
| TRACE-P / PHL | Check-ins + diary live; hypothesis ledger with review-state machine and revision history. |
| CAMCA / MAER | Schema live; UI still truthful placeholders (not built — recorded as NOT STARTED, not claimed). |
| Maker Console | Route is a truthful placeholder; no analytics UI exists yet; nothing private exposed. |
| Environment variables | Complete inventory confirmed: 4 auto-provisioned Supabase vars + 3 optional AI secrets. No others referenced. |
| Dependencies | package-lock pinned; lucide-react, react-router-dom 6, @supabase/supabase-js only. |
| Automated tests | None configured yet — recorded as an honest gap (TEST_STRATEGY). |
| Build/runtime | `npm run typecheck` + `npm run build` pass. |

## 2. Defects found

### D-1 — Help and Support unreachable when signed out (confirmed by live observation)
- **Expected:** The sign-in screen's "Help and support" link opens Help.
- **Actual:** `/help` was inside the protected route group, so unauthenticated visitors
  were redirected straight back to sign-in — the exact behaviour observed on the live site.
- **Root cause:** Route placed under `Protected` though the content requires no user data.
- **Priority:** High (user-facing dead end).
- **Repair:** New public Help page (`src/pages/Help.tsx`) with real content (getting started,
  AI honesty, voice, privacy, accessibility, limitations); route moved outside the protected
  group. A duplicate protected `/help` route now redirects to the public one, so the sidebar
  link still works when signed in.
- **Test:** Typecheck + build pass; route resolves at `/help` without a session.
- **Status:** VERIFIED WORKING (static verification; live click-through still pending).

### D-2 — Over-broad database grants (found by security-posture inspection)
- **Expected:** Least privilege; roles only get what their policies can use.
- **Actual:** The `anon` role held full CRUD grants on all 25 tables it can never use
  (all policies target `authenticated`); five append-only tables held UPDATE/DELETE
  grants to `authenticated` that no policy permits.
- **Root cause:** Initial migrations granted broadly before policies were finalised.
- **Priority:** Medium (defence-in-depth; no exploit path existed because RLS denied every row).
- **Repair:** Migration `harden_grants_least_privilege` — revoked all `anon` grants on every
  table and revoked UPDATE/DELETE from `authenticated` on the five append-only tables.
- **Test:** Re-run security posture after migration: policies unchanged, grants minimised.
- **Status:** VERIFIED WORKING (migration applied successfully).

## 3. What is genuinely working (code-verified, not yet click-tested)

Sign-in/registration UI and session flow; conversation save/archive/delete; memory
approve/delete/enable; diary CRUD; TRACE-P check-ins; PHL hypothesis + review-state +
revision history; SREE evidence records; knowledge library reader; biopsychosocial,
learning, practice, reminders CRUD; character selection persistence; futuristic design
system with reduced-motion; AI gateway with honest unconfigured state.

## 4. Honest gaps / blockers

- Live AI responses: `AI_PROVIDER` / `AI_MODEL` / `AI_API_KEY` secrets not configured
  (verified via deployment secrets list). Chat truthfully reports unconfigured.
- Interactive preview click-through of every screen not yet executed (no browser in this
  environment) — recorded in ACCEPTANCE_TEST_RESULTS.md as a gap, not a pass.
- No automated test runner configured yet.
- Devices/CAMCA, Emergency/MAER, Reports, Language, Privacy, Settings, Maker Console,
  Problem Explorer, Style Studio remain truthful placeholders (NOT STARTED).
- Clinical content review, ethics approval, and compatible BP device: external blockers.
