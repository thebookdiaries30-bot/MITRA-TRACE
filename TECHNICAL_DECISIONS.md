# TECHNICAL_DECISIONS.md — MITRA–TRACE

| # | Decision | Rationale | Alternatives considered | Consequence |
|---|----------|-----------|------------------------|-------------|
| D1 | Keep the Vite + React + TypeScript starter stack | The repository contained no prior app code; the stack matches Bolt's supported toolchain and the platform preference | Next.js, mobile-first stacks | None; fast builds, portable |
| D2 | Supabase for database, auth and edge functions | Pre-provisioned on the platform; RLS gives enforced per-user isolation; edge functions keep AI keys server-side | PGlite, custom backend | Provider lock-in accepted; documented |
| D3 | Email/password auth only | Spec Part 6 allows no invented identity providers; simplest secure flow | OAuth, magic links | Users manage own credentials |
| D4 | Typed data layer instead of direct client calls | Single place to check errors and map types; prevents ad-hoc queries in pages | Use Supabase client in components | One extra module |
| D5 | No AI provider faked when unconfigured | Spec non-negotiable: never fabricate model output | Mock responses labelled "demo" | Chat shows honest "not configured" until secrets are added |
| D6 | App-only scope; no ring/robot emulators | Owner app-only directive supersedes older simulator instructions | Ring/robot simulators | Device layer documented as future contracts only |
| D7 | CSS-only futuristic backdrop | Meets visual addendum while protecting startup speed, battery and accessibility | Canvas/WebGL/3D backgrounds | Subtle look; zero render cost |
| D8 | Character visuals from official PNGs | GLB assets are not present on this platform (recorded limitation) | 3D viewer via three.js | 3D viewer deferred until GLBs supplied |
| D9 | Placeholder pages state "planned, not built" | Honesty gate: a screen existing is not implementation | Hide unimplemented routes | Navigation shows full scope without fake functionality |
| D10 | Append-only analytics/audit tables | Spec §17.1 audit requirement; prevents silent tampering | Mutable logs | Storage grows; acceptable at current scale |
