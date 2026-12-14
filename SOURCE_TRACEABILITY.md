# SOURCE_TRACEABILITY.md — MITRA–TRACE

Maps every supplied source document to its status in this build, records conflicts and
resolutions, and lists limitations of the available material. Checked 14 December 2026.

## 1. Source inventory

| # | Source | Supplied as | Status | Notes |
|---|--------|-------------|--------|-------|
| S1 | MITRA-TRACE Complete Specification, Updated 11 Dec 2026, v3 (57 pages) | `public/MITRA_TRACE_Complete_Specification_Updated_11_Dec_2026_v3.pdf` | RETAINED — primary requirements source | Read in full; extracted text in `docs/spec-extracted/spec-v3.txt` |
| S2 | Duplicate copy of S1 | `public/MITRA_TRACE_Complete_Specification_Updated_11_Dec_2026_v3_(1).pdf` | SUPERSEDED by S1 | Byte-identical content (verified by diff of extracted text) |
| S3 | MITRA-TRACE Integrated Blueprint (21 pages, 8 Dec 2026) | `public/MITRA_TRACE_Integrated_Blueprint_21-page.pdf` | RETAINED as architecture background | Superseded where S1 expands it; S1 §1 and §26.1 confirm S1 incorporates S3 |
| S4 | Official two-character reference image | `public/MITRA_TRACE_official_two_character_reference.png` | RETAINED — character visual identity | MITRA + MIRA paired reference |
| S5 | MIRA portrait reference | `public/mira-reference.png` | RETAINED — character visual identity | |
| S6 | `mitra-trace.zip` (existing source code) | Referenced by master prompt | NOT AVAILABLE on this platform | Recorded limitation; see §3 |
| S7 | `MITRA_CHARACTER.glb`, `MIRA_CHARACTER.glb` | Referenced by master prompt | NOT AVAILABLE on this platform | Recorded limitation; see §3 |
| S8 | World-Class Software Development Master Prompt | Integrated into S1 §24 | RETAINED (via S1) | |
| S9 | Master Product Requirements and Feature Register | S1 §25 (feature traceability checklist) | RETAINED (via S1) | Extended in `FEATURE_REGISTER.csv` |
| S10 | Section 29 — Feature Requirements Update Rev 02 | S1 pages 41–46 | RETAINED — latest app-feature authority | Clinician-assessment education, video-call avatar, wake phrase, device discovery, BP, browser access |
| S11 | Section 30 — Clinical Assessment & Care-Pathway Addendum v1.0 | S1 pages 47–52 | RETAINED | Medical differential, MSE domains, therapy/medication education boundaries |
| S12 | Section 31 — Scientific Reasoning & Evidence Engine v1.0 | S1 pages 53–57 | RETAINED | SREE workflow, evidence repository, PHL extension, evaluation plan SRE-01..10 |
| S13 | Final Requirements Completeness / Master Authority addenda | Referenced by master prompt | INCORPORATED in the current master authority prompt text | No separate file supplied; requirements carried in the live prompt and S1 |
| S14 | Latest app-only authority directive (project owner) | Live master prompt, Part 1.3 / 1.4 | RETAINED — highest priority | Excludes all physical hardware and emulators from this release |
| S15 | Bolt-only development authority | Owner addendum (14 Dec 2026) | RETAINED | Bolt.new is the sole builder; one authoritative project; permanent docs list confirmed |
| S16 | Futuristic Visual Experience addendum | Owner addendum (14 Dec 2026) | RETAINED | Navy/electric-blue/cyan/ice palette, glassmorphism, CSS-only ambient background, reduced-motion support |

## 2. Conflict resolutions

| Conflict | Resolution | Label |
|----------|-----------|-------|
| S1/S3 ring-first architecture, ring/robot emulators, simulator screens vs. app-only directive (S14) | S14 wins: no ring/robot/projection screens or emulators; device layer documented as future contracts only | SUPERSEDED |
| S1 §13–14 hardware feasibility and acceptance tests | Out of release scope; retained as design background only | DEFERRED |
| S1 §23.2 conference demo using ring/robot simulators | Demo uses app features with synthetic data only; SIMULATED labels reserved for anything not fully real | UPDATED |
| Wake-word "always available" reading vs. §29.3 device-support conditions | Opt-in only on genuinely supporting platforms; browser fallback is tap-to-talk; never claim always-on | UPDATED |
| "Watch the patient" notebook idea vs. sensing boundaries | Interpreted per S1 §29.1 as clinician-assessment education, never passive observation or diagnosis | UPDATED |
| Physical BP measurement via watch vs. no wearable hardware | BP display implemented only for genuinely compatible authorised devices; otherwise NOT SUPPORTED state | BLOCKED (pending compatible device) |
| 3D GLB avatar viewer vs. missing GLB assets (S7) | Character experience rendered from supplied official portraits (S4/S5) with state animations and reduced-motion fallback; 3D viewer DEFERRED until GLBs are supplied | DEFERRED |

## 3. Material limitations on this platform

1. **No prior source code.** The repository is a fresh Vite + React + TypeScript starter; there
   is no pre-existing CulturaMind code or user data to preserve (S6 unavailable). The build
   therefore starts from the approved requirements, not from legacy code.
2. **No GLB character models** (S7). Character presence uses the supplied 2D official portraits.
3. **No separate standalone addendum files** for the completeness/authority directives (S13);
   their content is carried in the live master authority prompt.

## 4. Requirements priority for this release

P0 conference/app core per S1 §25.1, adjusted for app-only: app shell + navigation, MITRA AI
conversation with honest provider states, voice interaction with truthful platform limits,
language capability register, character selection from official portraits, conversation history
and memory separation, wellbeing diary, TRACE-P check-ins + PHL, SREE evidence records,
MITRA-MSE education, knowledge library, biopsychosocial workspace, privacy/consent controls,
MAER emergency workflows (test-mode), Maker Console with suppression, research evaluation
infrastructure, demo honesty labels.
