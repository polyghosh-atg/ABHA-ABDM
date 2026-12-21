# ABDM Total Workflow — M1+M2+M3+NHCX (multi-software · multi-facility · sandbox)

## Phase 0 — Sandbox + bridge (today, 1-2h)
1. sandbox.abdm.gov.in → SBXID (`clientId`) + `clientSecret`; register HIP+HIU per facility → `hipId/hiuId` (HFR id = HIP id).
2. `.env`: copy `.env.example`, set IDs + `ABDM_BRIDGE_URL=http://localhost:3200/api/abdm/callback` (later public HTTPS).
3. `GET /api/abdm/bridge` → bridge-services 200. If bridge change: `POST /api/abdm/bridge` then wait 5-15 min, re-check.
4. Local tunnel for callbacks: `cloudflared tunnel --url http://localhost:3200` → set as bridgeUrl. If 403 via API, update in portal UI.
5. All calls: `Authorization: Bearer <sessions token>` + `X-CM-ID: sbx` (prod: `abdm`, gw `apis.abdm.gov.in/api/hiecm`). Token ~30 min.

## Phase 1 — M1 ABHA identity
Aadhaar-OTP / mobile-OTP create (+2nd OTP if mobiles differ) → suggestion → `login/request/otp → login/verify (T-token+accounts) → login/verify/user (X-token)` → card (NO Accept header) + QR → Scan&Share profile arrives at bridge → match/create master → return token. Owner: HIS frontdesk; share ABHA to LIMS/RIS via master index. Test-sheet: inline validation, masked mobile, T≠X.

## Phase 2 — M2 HIP (hardest)
1. Master index first: `PatientMaster {ABHA → HIS:MRN, LIMS:LAB, RIS:RAD, PHARMACY:RX}` per facility.
2. `token/generate-token` (callback) → `hip/v3/link/carecontext` ONE per visit/report/study.
3. Discovery: PHR → bridge → query HIS+LIMS+RIS in parallel → `on-discover` careContexts `[{OPD-..},{LAB-..},{RAD-..}]`.
4. `on-init/on-confirm` + OTP → `consent hip/on-notify` STORE (ABDM won't resend!).
5. HI request `{consentId, range, pubkey, nonce, dataPushUrl}` → validate expiry/scope → fetch per system → `convertHIS/LIMS/RIS/Pharmacy` FHIR R4 NRCeS (OPConsultNote, DischargeSummary, DiagnosticReport, Prescription, Immunization, Wellness, HealthDocument; SNOMED/LOINC/ICD-10) → Fidelius ECDH+AES-GCM encrypt → push → `hi/notify`.
6. Callbacks: ack 202 immediately (`CallbackLog`), background work, monitor per facility. requestId header==body.

## Phase 3 — M3 HIU
Doctor `consent/init` → patient approves in PHR → `on-notify` (granted/denied/revoked/expired) → fetch artefact → `data-request` exact range + fresh keypair/nonce/push URL → remote HIPs push → decrypt → unified viewer in HIS (not inside LIMS/RIS) → timeouts/status for doctor → PURGE data+keys on revoke/expiry (certification fail point).

## Phase 4 — M4 NHCX (separate track, needs M1 prod)
Sandbox `hcxsbx`, own registration, reuses clientId. CoverageEligibilityRequest → Claim(preauth) → Claim(claim: Encounter+DiagnosticReport+MedicationRequest+discharge) → Payment notice callback+ack. Per-facility participant (HFR). Needs ICD-10 + package codes, per-payer docs, query→reprocess (not new claim).

## Phase 5 — Exit sandbox → production
Min ANY 2 milestones (usually M1+M2) → NHA functional tests → WASA audit → demo + exit form → prod creds (`X-CM-ID: abdm`) → per-facility go-live (HFR/HIP, bridge-services check). Cert per software, deploy per facility. One bridgeUrl routes by HIP ID.

## Multi-software × multi-facility rules
- Integration layer between gateway and HIS/LIMS/RIS/pharmacy; converters per system; events on every new record.
- One clientId = one bridgeUrl = route by HIP ID; central master preferred; per-facility monitoring.
- Local today: `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/abdm`; Vercel later: Neon pooler URL.
