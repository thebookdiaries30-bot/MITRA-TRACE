# ARCHITECTURE.md — MITRA–TRACE / CulturaMind

## Overview

Single-page application + hosted backend. One authoritative Bolt project.

- **Frontend:** Vite + React 18 + TypeScript + Tailwind CSS + lucide-react.
- **Backend:** Supabase — Postgres with row-level security, email/password authentication,
  and a Deno edge function acting as the AI gateway.
- **State:** React context (auth/session/profile) + local component state; data access via
  a typed data layer (`src/lib/api.ts`) that owns all Supabase calls.

## Module map (logical, per spec §21.2)

| Layer | Where | Responsibility |
|---|---|---|
| Presentation | `src/pages`, `src/components` | Screens, futuristic design system (`ui.tsx`, `index.css`), accessibility |
| Auth | `src/contexts/AuthContext.tsx` | Session, profile bootstrap, sign-in/up/out |
| Data layer | `src/lib/api.ts` | Typed CRUD for every domain; owner-scoped by RLS |
| Types | `src/lib/types.ts` | Shared domain contracts mirroring the DB |
| AI gateway | `supabase/functions/mitra-ai` | Server-side provider calls; secrets never in client; honest unconfigured state |
| Database | `supabase/migrations` | Versioned schema; two applied migrations (foundation + governance) |

## Database (applied migrations)

Foundation: `profiles`, `conversations`, `messages`, `long_term_memories`,
`wellbeing_diary`, `observations`, `hypotheses`, `hypothesis_revisions`, `biopsychosocial`,
`learning_goals`, `practice_sessions`, `reminders`.

Governance: `consent_grants`, `devices`, `device_events`, `trusted_contacts`,
`emergency_events`, `evidence_records`, `knowledge_items`, `mse_records`,
`analytics_events`, `audit_events`, `study_enrolments`, `study_responses`,
`support_evaluations`.

Every user-owned table: RLS enabled, four owner-scoped policies (select/insert/update/
delete, `auth.uid() = user_id`), grants limited to `authenticated`. `knowledge_items` is
shared read-only reference content. Delete cascades support full account deletion.

## Design system

Palette per the Futuristic Visual Experience addendum: midnight navy background,
electric-blue ambient, cyan interactive highlights, ice-blue secondary text, white primary
text, limited soft-violet accent, silver borders. Ambient backdrop is pure CSS (layered
radial gradients + masked circuit grid), zero JavaScript, no continuous animation.
`prefers-reduced-motion` and an in-app reduced-motion preference freeze all animation.

## Security posture

- All authorization enforced by Postgres RLS, not by hiding UI.
- AI provider calls proxied through the edge function; keys only as server secrets.
- Edge function verifies the caller's JWT before any work.
- Analytics and audit events are append-only and carry no private content.
- Known gaps recorded in `KNOWN_LIMITATIONS.md` until formal review.

## Key decisions

See `TECHNICAL_DECISIONS.md`. Source-of-truth map: `SOURCE_TRACEABILITY.md`.
