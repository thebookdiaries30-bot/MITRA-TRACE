# AGENTS.md — MITRA–TRACE / CulturaMind

## Project

CulturaMind, powered by MITRA AI — the software application of the MITRA–TRACE system.
Primary companion: MITRA (male-presenting fictional AI character). Secondary companion: MIRA
(female-presenting fictional AI character). Both are labelled AI at all times.

## Authority

The controlling requirements source is the 57-page "MITRA-TRACE Complete Application Build and
Conference Demonstration Specification, Updated 11 December 2026, Version 3" (in `public/`),
including Section 29 (Feature Requirements Update Rev 02), Section 30 (Clinical Assessment &
Care-Pathway Addendum) and Section 31 (Scientific Reasoning & Evidence Engine), read together
with the latest app-only authority directive from the project owner. See
`SOURCE_TRACEABILITY.md` for the full source map and `FEATURE_REGISTER.csv` for requirement status.

## Current release decision (app-only)

This release is one independent software application. Do NOT build: the physical Alliance Ring,
the physical MITRA robot, projection hardware, wearable firmware, custom sensor hardware, or
emulators of those devices. Future-compatible interfaces may be documented but not simulated as
working. This overrides older instructions requesting ring/robot emulators.

## Hard rules for any agent working here

1. **No fabrication.** Never invent AI responses presented as real model output, research
   findings, user data, test results, device connections, blood-pressure values or delivery
   confirmations. Unavailable functionality shows a truthful unavailable/blocked state.
2. **No fake evidence.** A screen existing is not implementation. Record TESTED only for tests
   actually executed, with environment and date in `ACCEPTANCE_TEST_RESULTS.md`.
3. **Clinical boundaries.** The app educates and organises; it never diagnoses, prescribes,
   selects treatment, conducts therapy, infers mental state from face/voice/wearable signals,
   or presents an MSE as a diagnosis. Observation ≠ hypothesis ≠ confirmed fact.
4. **Privacy.** Maker/researcher roles see only aggregated, suppressed, authorised data —
   never raw conversations, diaries, audio, PHL entries or health records. All access control
   is enforced server-side (Supabase RLS), never by hiding UI alone.
5. **One authoritative codebase.** Vite + React 18 + TypeScript + Tailwind + Supabase.
   Do not fork stacks. Preserve user data; never drop/overwrite records in migrations.
6. **Honest AI.** If no AI provider credential is configured, conversation shows a clearly
   labelled unavailable/test-mode state. Retrieval, search and external actions are only
   claimed when they actually happened.
7. **Companion safety.** No jealousy, guilt, possessiveness, dependency-building or
   engagement-pressure patterns. Pause/stop/mute always win. Human support is encouraged.
8. **Truthful status vocabulary.** REQUIRED / PROPOSED / IMPLEMENTED / SIMULATED / TESTED /
   VALIDATED / BLOCKED / DEFERRED / EXCLUDED are used exactly as defined in spec §3.4.

## Layout

- `src/` — application source (components, pages, lib, contexts)
- `supabase/` — database migrations and edge functions
- `docs/` — project documentation set (see Part 35 of the master prompt)
- `docs/spec-extracted/` — extracted text of the source PDFs (working reference)
- `FEATURE_REGISTER.csv` — live requirements/feature register (update, never fork)

## Verification before claiming anything works

Run `npm run build` and `npm run typecheck`. For UI features, exercise the running app and
record what was actually verified. Inspect console errors and failed network calls. Record
results in `ACCEPTANCE_TEST_RESULTS.md` with date and environment.
