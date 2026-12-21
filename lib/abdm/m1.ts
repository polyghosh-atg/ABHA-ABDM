// M1: ABHA enrolment + 2-step login on abhasbx base (NOT gateway).
// Base: https://abhasbx.abdm.gov.in/abha/api | headers: Authorization + REQUEST-ID + TIMESTAMP
// (+ T-TOKEN / X-TOKEN). Paths per ABHA V3 reference.
import axios from 'axios';
import { abhaBase, getSessionToken, abhaHeaders } from './gateway';

const v3 = (p: string) => `${abhaBase()}/${p}`;
const bearer = (t?: string) => (t ? (t.startsWith('Bearer ') ? t : `Bearer ${t}`) : '');
// T-TOKEN / X-TOKEN are sent as the raw token (no Bearer prefix) per sandbox behaviour.
const raw = (t?: string) => (t ? t.replace(/^Bearer\s+/i, '') : '');

export const m1 = {
  // body: { txnId, scope, loginHint, loginId(enc), otpSystem }
  requestEnrolOtp: (body: any, t: string) =>
    axios.post(v3('v3/enrollment/request/otp'), body, { headers: abhaHeaders(t) }),
  enrolByAadhaar: (body: any, t: string, txnId: string) =>
    axios.post(v3('v3/enrollment/enrol/byAadhaar'), body, {
      headers: abhaHeaders(t, { 'T-TOKEN': raw(txnId) }),
    }),
  loginRequestOtp: (body: any, t: string) =>
    axios.post(v3('v3/profile/login/request/otp'), body, { headers: abhaHeaders(t) }),
  loginVerify: (body: any, t: string, txnId: string) =>
    axios.post(v3('v3/profile/login/verify'), body, {
      headers: abhaHeaders(t, { 'T-TOKEN': raw(txnId) }),
    }),
  loginVerifyUser: (body: any, t: string, tToken: string) =>
    axios.post(v3('v3/profile/login/verify/user'), body, {
      headers: abhaHeaders(t, { 'T-TOKEN': raw(tToken) }),
    }), // X-token comes back here; use as X-TOKEN below
  // GET form per ABHA V3 reference (X-token required, body empty)
  getAbhaCard: (t: string, xToken: string) =>
    axios.get(v3('v3/profile/account/abha-card'), {
      headers: abhaHeaders(t, { 'X-TOKEN': raw(xToken) }),
      responseType: 'arraybuffer',
    }),
  getAbhaCardPost: (t: string, xToken: string) =>
    axios.post(v3('v3/profile/account/getAbhaCard'), {}, {
      headers: abhaHeaders(t, { 'X-TOKEN': raw(xToken) }),
    }),
  getProfile: (t: string, xToken: string) =>
    axios.get(v3('v3/profile/account'), {
      headers: abhaHeaders(t, { 'X-TOKEN': raw(xToken) }),
    }),
  qrCode: (t: string, xToken: string) =>
    axios.get(v3('v3/profile/account/qrCode'), {
      headers: abhaHeaders(t, { 'X-TOKEN': raw(xToken) }),
      responseType: 'arraybuffer',
    }),
};

export async function session() {
  return getSessionToken();
}
export { bearer };
