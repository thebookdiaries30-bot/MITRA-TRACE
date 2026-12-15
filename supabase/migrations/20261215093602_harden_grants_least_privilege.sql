/*
# Least-privilege grant hardening

1. Purpose
- The Data API exposes 25 tables. All are protected by row-level security with
  owner-scoped policies, so the `anon` (signed-out) role can never read or write any
  row — but it still holds table-level CRUD grants it can never use. Append-only tables
  (analytics, audit, device events, hypothesis revisions, study responses) also carry
  UPDATE/DELETE grants to `authenticated` that no policy permits.

2. Changes
- Revoke all privileges from `anon` on every public table (policies target
  `authenticated` only; the sign-in screen means anon needs nothing).
- Revoke UPDATE and DELETE from `authenticated` on append-only tables:
  analytics_events, audit_events, device_events, hypothesis_revisions, study_responses.
  (Their policies never allowed these verbs; this removes the unused grants too.)

3. Security
- Defence in depth only. No policy is changed or weakened; row-level security remains
  the enforcement layer.

4. Notes
- Non-destructive: no data, column, or table is modified. Fully safe to re-run
  (REVOKE is idempotent).
- `service_role` grants are untouched (none were made; the edge function uses the
  user's own JWT via the anon key).
*/

REVOKE ALL ON analytics_events FROM anon;
REVOKE ALL ON audit_events FROM anon;
REVOKE ALL ON biopsychosocial FROM anon;
REVOKE ALL ON consent_grants FROM anon;
REVOKE ALL ON conversations FROM anon;
REVOKE ALL ON device_events FROM anon;
REVOKE ALL ON devices FROM anon;
REVOKE ALL ON emergency_events FROM anon;
REVOKE ALL ON evidence_records FROM anon;
REVOKE ALL ON hypotheses FROM anon;
REVOKE ALL ON hypothesis_revisions FROM anon;
REVOKE ALL ON knowledge_items FROM anon;
REVOKE ALL ON learning_goals FROM anon;
REVOKE ALL ON long_term_memories FROM anon;
REVOKE ALL ON messages FROM anon;
REVOKE ALL ON mse_records FROM anon;
REVOKE ALL ON observations FROM anon;
REVOKE ALL ON practice_sessions FROM anon;
REVOKE ALL ON profiles FROM anon;
REVOKE ALL ON reminders FROM anon;
REVOKE ALL ON study_enrolments FROM anon;
REVOKE ALL ON study_responses FROM anon;
REVOKE ALL ON support_evaluations FROM anon;
REVOKE ALL ON trusted_contacts FROM anon;
REVOKE ALL ON wellbeing_diary FROM anon;

REVOKE UPDATE, DELETE ON analytics_events FROM authenticated;
REVOKE UPDATE, DELETE ON audit_events FROM authenticated;
REVOKE UPDATE, DELETE ON device_events FROM authenticated;
REVOKE UPDATE, DELETE ON hypothesis_revisions FROM authenticated;
REVOKE UPDATE, DELETE ON study_responses FROM authenticated;
