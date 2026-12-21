import { NextResponse } from 'next/server';
import { m1, session } from '@/lib/abdm/m1';
import { encryptAbha } from '@/lib/abdm/crypto';

// Proxy M1 ABHA sandbox calls. UI sends PLAIN values; server RSA-encrypts per V3 spec.
// Correct bodies per ABHA V3 reference (txnId:"" on first OTP, encrypted loginId/otp).
async function enc(v: any) {
  if (v === undefined || v === null || v === '') return v;
  try { return await encryptAbha(String(v)); } catch { return v; }
}

// Deep-search a response for the first token-like string (tokens.token, token, xToken…).
function deepToken(obj: any): string {
  let found = '';
  const seen = new Set<any>();
  const walk = (v: any) => {
    if (found || !v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    for (const [k, val] of Object.entries(v)) {
      const tokenish = /token/i.test(k) && !/expires|refresh|type|system/i.test(k);
      if (typeof val === 'string' && tokenish && val.length > 20) { found = val; return; }
      if (val && typeof val === 'object') walk(val);
    }
  };
  walk(obj);
  return found;
}

// Headers may carry T-TOKEN / X-TOKEN instead of the body.
const hdrToken = (headers: any, name: string) => {
  if (!headers) return '';
  const v = headers[name] ?? headers[name.toLowerCase()] ?? headers[name.toUpperCase()];
  return typeof v === 'string' ? v.replace(/^Bearer\s+/i, '') : '';
};

export async function GET() {
  try {
    const { getAbhaPublicKey } = await import('@/lib/abdm/crypto');
    const pub = await getAbhaPublicKey();
    return NextResponse.json({ ok: true, keyPreview: pub.slice(0, 60) + '...' });
  } catch (e: any) {
    return NextResponse.json({ error: e?.response?.data ?? e?.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { action: string } }) {
  try {
    const body = await req.json().catch(() => ({}));
    const t = await session();
    const a = params.action;
    if (a === 'enrol-otp') {
      // Step 1/4a: { txnId:"", scope, loginHint, loginId(encrypted), otpSystem }
      const out = {
        txnId: body.txnId ?? '',
        scope: body.scope ?? (body.loginHint === 'mobile' ? ['mobile-verify'] : ['abha-enrol']),
        loginHint: body.loginHint ?? 'aadhaar',
        loginId: await enc(body.loginId),
        otpSystem: body.otpSystem ?? (body.loginHint === 'mobile' ? 'abdm' : 'aadhaar'),
      };
      return NextResponse.json((await m1.requestEnrolOtp(out, t)).data);
    }
    if (a === 'enrol-aadhaar') {
      // Step 3: { txnId, scope, authData.otp.{txnId, otpValue(enc), mobile(enc)}, consent }
      const mobile = String(body.mobile ?? '').trim();
      if (mobile && !/^[6-9]\d{9}$/.test(mobile))
        return NextResponse.json({ error: { mobile: 'Invalid Mobile Number (UI check: must be 10 digits starting 6-9)', sent: mobile } }, { status: 400 });
      const out = {
        txnId: body.txnId,
        scope: body.scope ?? ['abha-enrol'],
        authData: { authMethods: ['otp'], otp: { txnId: body.txnId, otpValue: await enc(String(body.otp ?? '').trim()), mobile: mobile ? await enc(mobile) : undefined } },
        consent: { code: 'abha-enrollment', version: '1.4' },
      };
      return NextResponse.json((await m1.enrolByAadhaar(out, t, body.txnId)).data);
    }
    if (a === 'login-otp') {
      const out = {
        txnId: body.txnId ?? '',
        scope: body.scope ?? ['abha-login', 'mobile-verify'],
        loginHint: body.loginHint ?? 'mobile',
        loginId: await enc(body.loginId),
        otpSystem: body.otpSystem ?? 'abdm',
      };
      return NextResponse.json((await m1.loginRequestOtp(out, t)).data);
    }
    if (a === 'login-verify') {
      const out = {
        txnId: body.txnId,
        scope: body.scope ?? ['abha-login', 'mobile-verify'],
        authData: { authMethods: ['otp'], otp: { txnId: body.txnId, otpValue: await enc(String(body.otp ?? '').trim()) } },
      };
      const r: any = await m1.loginVerify(out, t, body.txnId);
      const data = r?.data ?? {};
      // Auto-expose the T-token: body tokens.token -> any token field -> response header
      const tToken = deepToken(data) || hdrToken(r?.headers, 'T-TOKEN') || hdrToken(r?.headers, 'x-token');
      return NextResponse.json({ ...data, tToken: data?.tToken ?? tToken });
    }
    if (a === 'login-verify-user') {
      const tt = body.tToken ?? body.xToken;
      if (!tt)
        return NextResponse.json({ error: { tToken: 'Missing T-token. Run "Verify login" first — it auto-fills from tokens.token.' } }, { status: 400 });
      const r: any = await m1.loginVerifyUser({ txnId: body.txnId, scope: ['abha-login'], ABHANumber: body.ABHANumber ?? body.abhaNumber }, t, tt);
      const data = r?.data ?? {};
      // Auto-expose the X-token: body tokens.token -> any token field -> response header
      const xToken = deepToken(data) || hdrToken(r?.headers, 'X-TOKEN') || hdrToken(r?.headers, 'x-token');
      return NextResponse.json({ ...data, xToken: data?.xToken ?? xToken });
    }
    if (a === 'profile')
      return NextResponse.json((await m1.getProfile(t, body.xToken)).data);
    if (a === 'qr')
      return NextResponse.json({ data: Buffer.from((await m1.qrCode(t, body.xToken)).data).toString('base64') });
    if (a === 'card') {
      // GET /v3/profile/account/abha-card with X-token (verified against sandbox: wrong path -> 404)
      const r: any = await m1.getAbhaCard(t, body.xToken);
      const buf = Buffer.from(r.data);
      const ct = String(r.headers?.['content-type'] ?? 'image/png');
      if (ct.includes('json')) return NextResponse.json(JSON.parse(buf.toString('utf8')));
      return NextResponse.json({ contentType: ct, imageBase64: buf.toString('base64') });
    }
    return NextResponse.json({ error: `unknown M1 action: ${a}` }, { status: 400 });
  } catch (e: any) {
    let err = e?.response?.data ?? e?.message;
    // arraybuffer responses (card/qr) arrive as Buffer — decode so errors are readable
    if (Buffer.isBuffer(err)) {
      const s = err.toString('utf8');
      try { err = JSON.parse(s); } catch { err = s; }
    }
    return NextResponse.json({ error: err }, { status: 500 });
  }
}
