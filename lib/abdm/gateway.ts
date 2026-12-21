// ABDM gateway helpers (V3). Verified live against sandbox 2026-10-04.
// Auth: POST /gateway/v0.5/sessions {clientId, clientSecret} (blog Sep-2026, live).
// hiecm calls need: Authorization: Bearer + X-CM-ID: sbx + REQUEST-ID + TIMESTAMP
// (bridge-services returns 401 without REQUEST-ID/TIMESTAMP).
import axios from 'axios';
import { randomUUID } from 'crypto';

export const gwBase = () => 'https://dev.abdm.gov.in';
export const abhaBase = () => 'https://abhasbx.abdm.gov.in/abha/api';
export const cmId = () => (process.env.NEXT_PUBLIC_ABDM_ENV === 'prod' ? 'abdm' : 'sbx');
const ts = () => new Date().toISOString();

export async function getSessionToken() {
  const { data } = await axios.post(`${gwBase()}/gateway/v0.5/sessions`, {
    clientId: process.env.ABDM_CLIENT_ID,
    clientSecret: process.env.ABDM_CLIENT_SECRET,
  });
  return data.accessToken as string; // ~30 min
}
// Headers for /api/hiecm gateway-routed calls (M2/M3 + bridge mgmt)
export const authHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  'X-CM-ID': cmId(),
  'REQUEST-ID': randomUUID(),
  TIMESTAMP: ts(),
  'Content-Type': 'application/json',
});
// Headers for ABHA APIs on abhasbx (M1): NO X-CM-ID, needs REQUEST-ID/TIMESTAMP
export const abhaHeaders = (token: string, extra: Record<string, string> = {}) => ({
  Authorization: `Bearer ${token}`,
  'REQUEST-ID': randomUUID(),
  TIMESTAMP: ts(),
  'Content-Type': 'application/json',
  ...extra,
});
export async function getBridgeServices() {
  const t = await getSessionToken();
  const { data } = await axios.get(`${gwBase()}/api/hiecm/gateway/v3/bridge-services`, {
    headers: authHeaders(t),
  });
  return data;
}
export async function updateBridgeUrl(bridgeUrl: string) {
  const t = await getSessionToken();
  const { data } = await axios.patch(
    `${gwBase()}/api/hiecm/gateway/v3/bridge/url`,
    { url: bridgeUrl },
    { headers: authHeaders(t) }
  );
  return data; // NOTE: takes 5-15 min to apply; may 403 via API (CloudFront WAF) -> update in portal UI
}
