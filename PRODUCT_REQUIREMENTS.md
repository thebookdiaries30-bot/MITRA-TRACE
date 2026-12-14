# PRODUCT_REQUIREMENTS.md — MITRA–TRACE / CulturaMind

Authoritative product requirements for the current release, consolidated from the 57-page
specification (Sections 1–31) and the latest owner directives. Full per-requirement tracing,
status and acceptance criteria live in `FEATURE_REGISTER.csv`.

## 1. Release scope

One independent software application (CulturaMind, powered by MITRA AI). No physical Alliance
Ring, MITRA Robot, firmware, hardware simulators or projection hardware. Future-compatible
interfaces may be documented but never simulated as working.

## 2. Permanent requirements

1. **Accounts and control** — registration, sign-in/out, sessions, profile, language,
   accessibility, AI disclosure, consent, memory settings, account deletion.
2. **MITRA AI conversation** — genuine multi-turn conversation through server-side provider
   adapters; honest unavailable state when no provider is configured; facts / user facts /
   inferences / suggestions / unknown separated; no fabricated answers or sources.
3. **Voice** — speech-to-text and text-to-speech with visible listening state, interrupt,
   stop, mute, captions, editable transcript; opt-in wake phrase only on genuinely
   supporting platforms; tap-to-talk fallback.
4. **Characters** — MITRA (primary) and MIRA (secondary), fictional AI identities, labelled
   AI everywhere; consistent selection app-wide; reduced-motion fallback; no dependency-
   building or manipulative companion behaviour.
5. **Records** — separate conversation history, long-term memory, wellbeing diary,
   TRACE-P observations, PHL hypotheses, biopsychosocial records; review, correct, archive,
   export, delete; nothing converted silently into permanent memory.
6. **TRACE-P / PHL** — voluntary user-reported check-ins; hypotheses keep observation
   reference, alternatives, supporting and contradicting evidence, uncertainty, review
   state and revision history; OBSERVATION ≠ HYPOTHESIS ≠ FACT.
7. **SREE** — evidence records with full provenance (source identity, retrieval date,
   evidence type, population, methods, outcomes, limitations, contradictions); conflicts
   preserved, never silently resolved.
8. **MITRA-MSE education** — clinician-informed assessment education; MSE documentation
   domains separated by provenance (self-report / clinician observation / interpretation /
   system hypothesis); an MSE is not a diagnosis; medication education only, never
   prescribing; therapy education only, never delivery.
9. **Knowledge library** — governed items with reviewer role, review status, jurisdiction,
   version and correction history; unreviewed content never presented as clinical guidance.
10. **Biopsychosocial workspace** — biological / psychological / social / strengths records
    with source, author, date, permission and revision history.
11. **CAMCA** — device inventory, explicit pairing with read-back confirmation, scoped
    per-data-type permissions, truthful connection states, revocation; BP values only from
    genuinely compatible devices, otherwise NOT SUPPORTED.
12. **MAER** — trusted contacts, verification, confirm-and-cancel flow, nine-state truthful
    status machine; no fake delivery confirmations; test endpoints only in evaluation.
13. **MSPTA** — server-side authorization, least privilege, RLS isolation, audit logging,
    input validation, AI threat model (prompt injection, untrusted documents, tool misuse).
14. **Maker Console** — separate protected area; aggregate analytics with small-cell
    suppression (threshold 5); no access to raw private records; audit-logged.
15. **Research evaluation** — consent-based before/after workflow, pseudonymous IDs,
    withdrawal, missing-data reporting; no causal claims from software tests.
16. **Multilingual and cultural intelligence** — capability register with per-skill tested
    status; no untested language claims; no inferences from accent, name or location.
17. **Visual experience** — futuristic navy/electric-blue/cyan identity per the visual
    addendum; glassmorphism panels; CSS-only ambient background; readable contrast,
    reduced-motion and performance constraints preserved.
18. **Honesty gates** — statuses (REQUIRED / IMPLEMENTED / SIMULATED / TESTED / VALIDATED /
    BLOCKED / DEFERRED / EXCLUDED) used exactly as defined; no feature reported complete
    without executed evidence.
