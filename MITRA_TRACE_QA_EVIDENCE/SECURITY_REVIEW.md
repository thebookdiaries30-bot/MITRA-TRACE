# SECURITY_REVIEW — MITRA–TRACE

Date: 15 December 2026. Scope: authentication, authorization, secrets, data isolation,
AI gateway. Method: direct code inspection + platform security posture report + security
advisor run.

## Findings summary

| ID | Area | Severity | Finding | Disposition |
|---|---|---|---|---|
| S-1 | Authorization | Info | All 25 tables owner-scoped RLS: select/insert/update/delete with `auth.uid() = user_id`; knowledge_items shared read-only (`USING (true)`, documented) | VERIFIED CORRECT |
| S-2 | Grants | Medium | `anon` held unused full CRUD grants; 5 append-only tables held unused UPDATE/DELETE grants | FIXED — `harden_grants_least_privilege` migration applied |
| S-3 | Secrets | Pass | No secret in client code. Only `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (public by design). AI key only in edge function via `Deno.env.get` | VERIFIED |
| S-4 | AI gateway | Pass | Verifies `Authorization` JWT via `supabase.auth.getUser()` before any work; provider errors returned as generic 502 without leaking upstream detail beyond a truncated server-side log | VERIFIED |
| S-5 | Prompt injection | Partial | Retrieved/model content is rendered as text (React escapes); no `dangerouslySetInnerHTML` anywhere | VERIFIED; full AI threat-model test (SRE-07) pending AI provider configuration |
| S-6 | Session | Pass | `onAuthStateChange` wrapped in async IIA (no deadlock); sign-out clears profile state; protected routes redirect unauthenticated users | VERIFIED |
| S-7 | Error leakage | Pass | Auth errors surface Supabase's own messages (no account-existence leaks introduced by app code) | VERIFIED |
| S-8 | Audit | Pass | `audit_events`/`analytics_events` append-only (UPDATE/DELETE now revoked at grant level too) | VERIFIED |
| S-9 | Password recovery | Gap | Not implemented; recorded as known limitation, no fake flow present | DOCUMENTED |
| S-10 | Rate limiting | Gap | Edge function has no rate limit; acceptable for current stage; documented for pre-release | DOCUMENTED |

## Cross-user isolation statement

Every private table's policies compare the row's `user_id` with the caller's `auth.uid()`.
No policy uses `USING (true)` except `knowledge_items` (intentionally shared, read-only,
clinically reviewed content). Maker Console has no data access yet — nothing private is
exposed to it.
