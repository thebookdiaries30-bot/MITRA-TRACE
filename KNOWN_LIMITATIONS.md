# KNOWN_LIMITATIONS.md — MITRA–TRACE

Honest record of what this version cannot do. Updated as work proceeds. Last: 14 December 2026.

## Blocked on external dependencies

1. **Live AI responses** — no AI provider key is configured. The chat reports
   "provider not configured" truthfully instead of simulating answers. Adding
   `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` secrets activates real responses through
   the deployed gateway.
2. **Blood-pressure device data** — requires a genuinely compatible, authorised device;
   none is available on this platform. BP reads NOT SUPPORTED until one exists.
3. **Wake-word background listening** — depends on device/OS support; the app offers
   tap-to-talk and explains the limitation rather than claiming always-on operation.

## Missing supplied assets

4. **GLB character models** — `MITRA_CHARACTER.glb` / `MIRA_CHARACTER.glb` are not on this
   platform. Characters render from the supplied official 2D references; the 3D viewer is
   deferred.
5. **Prior source export** — no `mitra-trace.zip` was available; the repository started
   from the approved requirements, not from legacy code.

## Not yet built (planned, in FEATURE_REGISTER.csv)

6. Reports and charts, devices/CAMCA, emergency centre (MAER), language, privacy,
   settings, help, Maker Console, Problem Explorer, Style Studio — navigation exists
   with truthful placeholders. TRACE-P check-ins, PHL, SREE, MSE education,
   biopsychosocial, learning, social practice and reminders are now built (see CHANGELOG
   0.3.0); their data layer and schema were already live.
7. Style Studio (needs compatible outfit assets; no colour-change-as-garment pretending).

## Process gaps

8. No unit/integration test runner configured yet; testing is manual + static so far.
9. Clinical content requires qualified professional review before any clinical-guidance
   presentation; the knowledge library schema supports this but no reviewed content has
   been authored.
10. Legal/regulatory register (DPDP, CDSCO, accessibility) requires qualified review —
    placeholder documented, not claimed complete.
11. Research evaluation requires ethics approval before any human-participant data.
