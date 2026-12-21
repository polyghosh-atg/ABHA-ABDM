# ABDM Progress Note — pause point (2026-10-04) · updated 2026-12-21

## Where everything lives
- App: `H:\LORDSSOFT\ABDM` (Next.js 14, `npm run dev -p 3200`, builds green)
- DB: local Postgres `abdm@localhost:5432` (later: Neon URL in `.env` for Vercel)
- Secrets: `.env` (sandbox only). Full workflow: `docs/WORKFLOW.md`

## Credentials on file
- Bridge/Client ID: `SBXID_039019` (APPSTRICE TECHNOLOGIES, active)
- Client secret: in `.env` (never committed — `.env` is gitignored)
- HPID (Facility Manager): `71-2002-5464-2416`
- Facility: `appstromed / IN1910027023`, HIP = `IN1910027023`, HIU = `IN1910027023`
- DB seeded: Facility + 4 systems (HIS/LIMS/RIS/PHARMACY)

## Verified live against sandbox
- `POST https://dev.abdm.gov.in/gateway/v0.5/sessions` → token OK (~30 min)
- `GET https://dev.abdm.gov.in/api/hiecm/gateway/v3/bridge-services` → bridge active, **`services: []` (empty)**
- Critical header finding: hiecm calls 401 without `REQUEST-ID` + `TIMESTAMP` (fixed in `lib/abdm/gateway.ts`)
- Correct URL map (fixed in code): auth `/gateway/v0.5/sessions` · bridge `/api/hiecm/gateway/v3/bridge-*` · M1 `https://abhasbx.abdm.gov.in/abha/api/v3/...` (no X-CM-ID, needs T-TOKEN/X-TOKEN) · M2/M3 gateway-relative (`hip/v3/*`, `consent/v3/*`, `data-flow/v3/*`, `user-initiated-linking/v3/*`, `patient-share/v3/on-share`)
- `facilitysbx.abdm.gov.in` unreachable from here (TCP 443 timeout) → linkage must be portal UI

## Pending (resume here)
1. **Portal:** `hspsbx.abdm.gov.in` → facility `IN1910027023` → Software Linkage → link to `SBXID_039019` as HIP (`LORDSSOFTHIP`) + HIU (`LORDSSOFTHIU`)
2. Re-run bridge check → `services[]` should list HIP/HIU
3. Point bridge URL at public tunnel (`cloudflared tunnel --url http://localhost:3200` → `PATCH /api/abdm/bridge`, or portal if 403 WAF)
4. M1 test flow on `abhasbx` (test ABHA, no real Aadhaar)
5. M2 HIP link/discovery/consent/FHIR push → M3 HIU fetch/viewer/purge → NHCX → sandbox exit (any 2 milestones → functional tests → WASA → exit form)

## Session status — 2026-12-21
- App RUNNING: `npm run dev` on http://localhost:3200 (all pages 200: / /abha /hip /hiu /nhcx /admin)
- Tunnel LIVE: `https://houses-pichunter-stereo-wow.trycloudflare.com` → callback 202 verified
- Bridge URL UPDATED to tunnel (`/api/abdm/callback`) and CONFIRMED via `GET /api/abdm/bridge`
- Bridge `active: true`, but `services: []` STILL EMPTY → pending item 2 not done
- `TIMESTAMP` header needs `yyyy-MM-ddTHH:mm:ss.fffZ` (plain `o` format → ABDM-1016 Invalid Timestamp)
- M1 sandbox REACHABLE: RSA key fetch 200, login-otp returns real ABDM validation error (mobile rejected → good, route is live)
- DB: 1 facility (appstromed) + 4 systems; 0 patients / 0 careContexts / 0 consents / 0 claims
- `npx tsc --noEmit` clean. `npm run build` blocked by EPERM on prisma engine DLL while dev server holds it (stop dev, build, restart)

## UI redesign — 2026-12-21
- Full design system added: `app/globals.css` (tokens, `.btn*`, `.card`, `.badge*`, `.tbl`, `.pre-json`, `.chip`, `.field`), `tailwind.config.ts` (brand palette, custom shadows, `fade-up` animation, spacing 4.5/13)
- Shared components: `components/ui.tsx` (PageHeader, Card, Stat, Field, JsonPanel, Callout, Empty, Segmented, StatusDot), `components/icons.tsx` (18 inline SVG icons), `components/Sidebar.tsx`, `components/MobileNav.tsx`
- All 6 pages rebuilt on the new system: `/`, `/admin`, `/abha`, `/hip`, `/hiu`, `/nhcx`. Layout switched from top-nav to fixed left sidebar + mobile scroll nav
- `npm run build` GREEN (11 routes). `npx tsc --noEmit` clean
- NOTE: `npm run build` fails with EPERM on the Prisma engine DLL if the dev server is running — stop dev first, then build, then restart dev

## ABDM / Arogya Setu palette (extracted from live site) — 2026-12-21
Source: `abdm.gov.in/static/css/main.*.css` (React SPA — HTML is empty, tokens live in CSS vars)

| Token | Value | Use |
|---|---|---|
| `--primary` / `--bg-blue-gray` | `#264488` | brand navy — nav, buttons, table heads |
| `--primary-button` / `--primary-one` | `#1b346e` | primary button fill, link hover |
| `--bg-secondary` | `#162a61` | darkest navy, export-btn hover |
| `--accent` | `#ff7a18` | orange accent — active states, brand mark |
| `--secondary-title` / `--color-secondary` | `#c2551e` | rust — ABDM feature-card gradient end |
| `.arogya-form-submit-btn` | `#e27017` | orange form submit |
| `--bg-primary` / `--card-border` | `#e9ecf3` | light surface / card border |
| `--abdm-white` | `#eaeef7` | haze surface |
| `--card-border` | `#e9e9f3` | soft border |
| `--border-color` | `#ededf6` | softer border |
| `--gray-text` / `--grey-text-2` | `#494957` / `#525252` | body + secondary text |
| `--microsite-heading` | `#3c3c3c` | headings (dark) |
| `--card-label` | `#9a9a9a` | muted labels |
| `--success-card-title` | `#4586e0` | success/link blue |
| navbar gradient | `linear-gradient(180deg,#264488,#385fb9 99%,#264488)` | sidebar + mobile bar |
| feature-card gradient | `linear-gradient(64deg,rgba(38,68,136,.08),rgba(199,89,34,.08))` | alternating card wash (navy→rust) |
| `.light-theme .card-shadow` | `0 3px 6px rgba(0,0,0,.078)` | card elevation |
| font | Roboto (300/400/500/700/900) | ABDM typeface |
| radius scale | `.375 / .5 / .75 / 1 / 1.25 / 2 rem` | Bootstrap-based |

Tailwind mapping: `brand-*` = navy scale · `accent-*` = orange scale · `mist-*` = light surfaces · `ink-*` = text grays.

## Resume commands
```
cd F:\LORDSSOFT\ABDM
npm run dev   # :3200  |  npx prisma studio  # DB UI
cloudflared tunnel --url http://localhost:3200
```

## Still pending (unchanged blockers)
1. **Portal** `hspsbx.abdm.gov.in` → facility `IN1910027023` → Software Linkage → link `SBXID_039019` as HIP (`LORDSSOFTHIP`) + HIU (`LORDSSOFTHIU`) — MANUAL, blocks everything downstream
2. Re-run `GET /api/abdm/bridge` → `services[]` must list HIP/HIU
3. M1 full flow on `abhasbx` (test ABHA, no real Aadhaar)
4. M2 HIP link/discovery/consent/FHIR push → M3 HIU fetch/viewer/purge → NHCX
5. Code gaps: `lib/fidelius.ts` is a base64 STUB (needs real ECDH+AES-GCM), `lib/fhir/converters.ts` emits simplified resources (not NRCeS profiles), `app/api/abdm/callback/[[...slug]]/route.ts` acks but does NO background work (TODO), `lib/abdm/nhcx.ts` is constants only
