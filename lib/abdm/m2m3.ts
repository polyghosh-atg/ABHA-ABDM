// M2 HIP + M3 HIU. Bases/paths per Nirmitee V3 collection (gatewayBaseUrl-relative).
// All callbacks into our bridge: ack 202 immediately, work in background.
import axios from 'axios';
import { gwBase, getSessionToken, authHeaders } from './gateway';

const g = (p: string) => `${gwBase()}/${p}`;
const post = (path: string, body: any) =>
  getSessionToken().then((t) => axios.post(g(path), body, { headers: authHeaders(t) }));

export const hip = {
  generateToken: (body: any) => post('v3/token/generate-token', body), // KNOWN 403 in sbx (WSO2) - may need portal
  linkCareContext: (body: any) => post('hip/v3/link/carecontext', body), // one care-context per call
  onDiscover: (body: any) => post('user-initiated-linking/v3/patient/care-context/on-discover', body),
  onInit: (body: any) => post('user-initiated-linking/v3/link/care-context/on-init', body),
  onConfirm: (body: any) => post('user-initiated-linking/v3/link/care-context/on-confirm', body),
  hipOnNotify: (body: any) => post('consent/v3/request/hip/on-notify', body),
  hiOnRequest: (body: any) => post('data-flow/v3/health-information/hip/on-request', body),
  hiNotify: (body: any) => post('data-flow/v3/health-information/notify', body),
  onShare: (body: any) => post('patient-share/v3/on-share', body),
};
export const hiu = {
  consentInit: (body: any) => post('consent/v3/request/init', body),
  consentStatus: (body: any) => post('consent/v3/request/status', body),
  consentFetch: (body: any) => post('consent/v3/fetch', body),
  hiRequest: (body: any) => post('data-flow/v3/health-information/request', body),
};
