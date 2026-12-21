# ABDM — Ayushman Bharat Digital Mission Console

Multi-software, multi-facility ABDM **V3** sandbox implementation: ABHA identity (M1), HIP linking and FHIR push (M2), HIU consent and data fetch (M3), and NHCX claims (M4).

Built with Next.js 14 (App Router), TypeScript, Prisma + PostgreSQL, and Tailwind CSS.

---

## Milestones covered

| Milestone | Scope | Route |
|---|---|---|
| **M1 · ABHA** | Aadhaar/mobile enrolment, 2-step login (T-token → X-token), ABHA card, QR, profile | `/abha` |
| **M2 · HIP** | Patient master index (ABHA → HIS/LIMS/RIS/PHARMACY ids), care-context linking, discovery, FHIR R4 conversion, consent + data push | `/hip` |
| **M3 · HIU** | Consent init/status/fetch, data-request with fresh keypair + nonce, unified viewer, revoke + purge | `/hiu` |
| **M4 · NHCX** | Coverage eligibility, pre-authorisation, claim, payment notice lifecycle | `/nhcx` |

Supporting pages: `/` (operations dashboard), `/admin` (facility + master data, callback log).

---

## Quick start

```bash
npm install
cp .env.example .env      # then fill in your sandbox credentials
npm run db:push           # apply prisma/schema.prisma to Postgres
npm run dev               # http://localhost:3200
```

### Environment

```ini
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/abdm?schema=public"
ABDM_CLIENT_ID=""         # from sandbox.abdm.gov.in
ABDM_CLIENT_SECRET=""
ABDM_HIP_ID=""            # Health Information Provider id (your HFR id)
ABDM_HIU_ID=""            # Health Information User id
ABDM_BRIDGE_URL="http://localhost:3200/api/abdm/callback"
NEXT_PUBLIC_ABDM_ENV="sbx"   # 'sbx' | 'prod'
```

> `.env` is gitignored. Never commit sandbox or production credentials.

### Public tunnel (required for ABDM callbacks)

ABDM delivers callbacks to a publicly reachable bridge URL:

```bash
cloudflared tunnel --url http://localhost:3200
# then point the bridge at it:
curl -X POST http://localhost:3200/api/abdm/bridge \
  -H 'Content-Type: application/json' \
  -d '{"bridgeUrl":"https://<subdomain>.trycloudflare.com/api/abdm/callback"}'
```

The URL takes **5–15 minutes** to propagate. Verify with `GET /api/abdm/bridge`.

---

## Architecture

```
app/
  api/
    admin/                 CRUD for facilities, patients, care-contexts, consents, claims
    abdm/bridge/           GET bridge-services · POST update bridge URL
    abdm/callback/[...]/   Generic async receiver — acks 202 immediately, logs to CallbackLog
    abdm/hip/[action]/     M2/M3 gateway passthroughs (link, discover, consent, data-request)
    abdm/m1/[action]/      M1 ABHA proxy — server-side RSA encryption of loginId/OTP
lib/
  abdm/gateway.ts          Session token, auth headers, bridge management
  abdm/m1.ts               ABHA endpoints (abhasbx base)
  abdm/m2m3.ts             HIP + HIU gateway-relative endpoints
  abdm/crypto.ts           RSA public-key fetch + encryption for ABHA payloads
  abdm/nhcx.ts             NHCX base + flow constants
  fhir/converters.ts       Per-system FHIR R4 bundle conversion (HIS/LIMS/RIS/Pharmacy)
  fidelius.ts              ECDH + AES-GCM bundle encryption
  master-index.ts          ABHA → per-system patient identifier mapping
  db.ts                    Prisma client singleton
prisma/schema.prisma       Facility, SoftwareSystem, PatientMaster, CareContext, Consent, ConsentKey, NhcxClaim, CallbackLog
```

### ABDM gateway notes

- Auth: `POST /gateway/v0.5/sessions` → access token (~30 min)
- `hiecm` calls **require** `Authorization`, `X-CM-ID`, `REQUEST-ID`, `TIMESTAMP`
- `TIMESTAMP` must be `yyyy-MM-ddTHH:mm:ss.fffZ` — other ISO variants return `ABDM-1016 Invalid Timestamp`
- M1 (`abhasbx.abdm.gov.in`) takes **no** `X-CM-ID`, but needs `T-TOKEN` / `X-TOKEN`
- M2/M3 paths are gateway-relative (`hip/v3/*`, `consent/v3/*`, `data-flow/v3/*`, `user-initiated-linking/v3/*`, `patient-share/v3/on-share`)

---

## Sandbox onboarding checklist

1. Register the bridge at `sandbox.abdm.gov.in` → obtain `clientId` + `clientSecret`
2. Link the facility at `hspsbx.abdm.gov.in` → **Software Linkage** → register your client as **HIP** and **HIU**
3. `GET /api/abdm/bridge` → `services[]` must list HIP + HIU (stays empty until step 2 completes)
4. Point the bridge URL at your tunnel and wait 5–15 min
5. Run M1 → M2 → M3 → M4, watching `/admin#callbacks`

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server on port 3200 |
| `npm run build` | Production build (`prisma generate && next build`) |
| `npm start` | Serve the production build |
| `npm run db:push` | Sync Prisma schema to the database |
| `npm run db:studio` | Prisma Studio data browser |

> Stop the dev server before `npm run build` on Windows — the running process locks the Prisma engine DLL and the build fails with `EPERM`.

---

## Documentation

- [`docs/WORKFLOW.md`](docs/WORKFLOW.md) — full M1→M4 workflow, per-phase spec, multi-software rules
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — current state, live-verified findings, pending work, ABDM palette reference

---

## Status

Implemented end-to-end and verified live against the ABDM sandbox (session auth, bridge services, M1 ABHA routes). M2/M3 flows are implemented against the documented V3 contracts but require portal-side HIP/HIU linkage before they can be exercised live.

**Known gaps** — tracked in `docs/PROGRESS.md`:

- `lib/fidelius.ts` — base64 placeholder; needs real ECDH → AES-GCM per the NHA spec
- `lib/fhir/converters.ts` — simplified resources; needs full NRCeS profiles with SNOMED/LOINC/ICD-10
- `app/api/abdm/callback/[[...slug]]/route.ts` — acknowledges and logs, but does not yet run the per-route background work
- `lib/abdm/nhcx.ts` — constants only; NHCX flows are modelled locally rather than sent to `hcxsbx`

## License

Private project. All rights reserved.
