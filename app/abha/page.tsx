'use client';
import { useState } from 'react';
import { PageHeader, Card, Field, JsonPanel, Callout, SectionTitle, Empty } from '@/components/ui';
import { IconAbha, IconKey, IconShield, IconPulse, IconWarn, IconRefresh } from '@/components/icons';

const F = ({ label, hint, children }: any) => (
  <Field label={label} hint={hint}>{children}</Field>
);

export default function Abha() {
  const [out, setOut] = useState('');
  const [xToken, setXToken] = useState('');
  const [enrolTxn, setEnrolTxn] = useState('');
  const [enrolOtp, setEnrolOtp] = useState('');
  const [loginTxn, setLoginTxn] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [accounts, setAccounts] = useState<any[]>([]);
  const [tToken, setTToken] = useState('');
  const [cardImg, setCardImg] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ aadhaar: '809052432278', mobile: '7003254697', loginId: '7003254697', abhaNumber: '' });
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function call(action: string, body: any) {
    setOut('…calling…');
    setBusy(true);
    try {
      const r = await fetch(`/api/abdm/m1/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      setOut(JSON.stringify(j, null, 2));
      const tid = (j as any)?.txnId;
      if (tid) {
        if (action.startsWith('enrol')) setEnrolTxn(tid);
        else if (action.startsWith('login')) setLoginTxn(tid);
      }
      if (action === 'login-verify' && Array.isArray((j as any)?.accounts)) setAccounts((j as any).accounts);
      const deep = (o: any): string => {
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
        walk(o);
        return found;
      };
      if (action === 'login-verify') {
        const tt = (j as any)?.tToken || (j as any)?.tokens?.token || (j as any)?.token || deep(j);
        if (tt) setTToken(tt);
      }
      if (action === 'login-verify-user') {
        const xt = (j as any)?.xToken || (j as any)?.tokens?.token || (j as any)?.token || deep(j);
        if (xt) setXToken(xt);
      }
      if (action === 'card') {
        const b64 = (j as any)?.imageBase64 || (j as any)?.card || (j as any)?.data;
        const ct = (j as any)?.contentType || 'image/png';
        if (typeof b64 === 'string' && b64.length > 100) setCardImg(`data:${ct};base64,${b64}`);
      }
      return j;
    } catch (e: any) {
      setOut('ERROR: ' + e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Milestone 1 · Identity"
        title="ABHA Enrolment, Login & Card"
        subtitle="Create and authenticate an Ayushman Bharat Health Account against the ABDM sandbox, then fetch the health card or QR."
        actions={
          <span className="badge badge-brand">
            <IconPulse className="h-3 w-3" /> abhasbx.abdm.gov.in
          </span>
        }
      />

      <Callout tone="amber" title="Read this — fixes the 3 common errors">
        <ol>
          <li><b>OTP expired</b> (both flows): sandbox OTPs live ~30–60s and are single-use. Request → enter within seconds. Never reuse an OTP or share one OTP/txnId across Enrol ↔ Login — they are separate flows with separate boxes.</li>
          <li><b>Invalid Mobile Number</b> on enrol: step 3 wants the <b>Aadhaar-linked mobile</b>. Leave the mobile box <b>empty</b> on the first try (creates ABHA with linked mobile only). Only add a number if it <i>is</i> the linked mobile.</li>
          <li><b>Empty accounts[]</b>: normal when verify <i>fails</i>. The accounts list appears only on a <b>successful</b> login-verify — then pick one below to get the X-token.</li>
          <li><b>T-token / X-token auto-paste</b> from the gateway response (<code>tokens.token</code>, or response headers). No manual copying needed.</li>
        </ol>
      </Callout>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Enrol */}
        <Card title="1 · Enrol — Aadhaar first" subtitle="Creates a brand-new ABHA" icon={<IconAbha className="h-4 w-4" />}>
          <div className="space-y-4">
            <F label="Aadhaar number" hint="12 digits">
              <input value={f.aadhaar} onChange={set('aadhaar')} className="font-mono tracking-wider" />
            </F>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" disabled={busy} onClick={() => call('enrol-otp', { txnId: '', scope: ['abha-enrol'], loginHint: 'aadhaar', loginId: f.aadhaar, otpSystem: 'aadhaar' })}>
                Send Aadhaar OTP
              </button>
              <button className="btn-secondary" disabled={busy} onClick={() => call('enrol-otp', { txnId: enrolTxn, scope: ['abha-enrol'], loginHint: 'aadhaar', loginId: f.aadhaar, otpSystem: 'aadhaar' })}>
                Resend (uses txnId)
              </button>
            </div>
            <F label="Enrol txnId" hint="auto-fills after the OTP request">
              <input value={enrolTxn} onChange={e => setEnrolTxn(e.target.value)} placeholder="enrol txnId" className="font-mono text-xs" />
            </F>
            <F label="Aadhaar OTP" hint="fresh OTP — verify within seconds">
              <input value={enrolOtp} onChange={e => setEnrolOtp(e.target.value)} placeholder="OTP on Aadhaar-linked mobile" className="font-mono tracking-[.3em]" />
            </F>
            <F label="Communication mobile" hint="OPTIONAL — leave empty on first try">
              <input value={f.mobile} onChange={set('mobile')} placeholder="empty = use linked mobile" className="font-mono" />
            </F>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" disabled={busy} onClick={() => call('enrol-aadhaar', { txnId: enrolTxn, otp: enrolOtp, mobile: f.mobile || undefined })}>
                Verify & create ABHA
              </button>
              <button className="btn-secondary" disabled={busy} onClick={() => call('enrol-aadhaar', { txnId: enrolTxn, otp: enrolOtp })}>
                Try without mobile
              </button>
            </div>
          </div>
        </Card>

        {/* Login */}
        <Card title="2 · Login existing ABHA" subtitle="Mobile or ABHA number" icon={<IconKey className="h-4 w-4" />}>
          <div className="space-y-4">
            <F label="Login ID" hint="mobile number or ABHA number">
              <input value={f.loginId} onChange={set('loginId')} className="font-mono" />
            </F>
            <button className="btn-primary w-full" disabled={busy} onClick={() => { setAccounts([]); call('login-otp', { scope: ['abha-login', 'mobile-verify'], loginHint: /^\d{10}$/.test(f.loginId) ? 'mobile' : 'abha-number', loginId: f.loginId, otpSystem: 'abdm' }); }}>
              Send login OTP (fresh txnId)
            </button>
            <F label="Login txnId" hint="auto-fills — do NOT use the enrol txnId here">
              <input value={loginTxn} onChange={e => setLoginTxn(e.target.value)} placeholder="login txnId" className="font-mono text-xs" />
            </F>
            <F label="Login OTP" hint="fresh OTP for THIS txnId">
              <input value={loginOtp} onChange={e => setLoginOtp(e.target.value)} placeholder="OTP on login mobile" className="font-mono tracking-[.3em]" />
            </F>
            <button className="btn-primary w-full" disabled={busy} onClick={() => call('login-verify', { txnId: loginTxn, otp: loginOtp, scope: ['abha-login', 'mobile-verify'] })}>
              Verify login → T-token + accounts
            </button>
            <F label="T-token" hint="auto-fills from Verify login — required by Select account">
              <input value={tToken} onChange={e => setTToken(e.target.value)} placeholder="T-token" className="font-mono text-xs" />
            </F>

            <div className="space-y-2">
              <SectionTitle hint={`${accounts.length} found`}>Accounts on this mobile</SectionTitle>
              {accounts.length === 0 ? (
                <Empty icon="◇" title="Empty until a login-verify succeeds" hint="On success each ABHA appears here — click to select." />
              ) : (
                <ul className="space-y-1.5">
                  {accounts.map((a: any, i: number) => (
                    <li key={i}>
                      <button
                        className="btn-secondary w-full justify-between !text-left"
                        onClick={() => {
                          setF({ ...f, abhaNumber: a.ABHANumber || a.abhaNumber || '' });
                          call('login-verify-user', { txnId: loginTxn, tToken, ABHANumber: a.ABHANumber || a.abhaNumber });
                        }}
                      >
                        <span className="truncate font-mono text-xs">{a.ABHANumber || a.abhaNumber || JSON.stringify(a).slice(0, 60)}</span>
                        <span className="shrink-0 text-[11px] text-accent-600">select →</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <F label="ABHA number" hint="or click an account above">
              <input value={f.abhaNumber} onChange={set('abhaNumber')} placeholder="91-xxxx-xxxx-xxxx" className="font-mono" />
            </F>
            <button className="btn-primary w-full" disabled={busy} onClick={() => call('login-verify-user', { txnId: loginTxn, tToken, ABHANumber: f.abhaNumber || undefined })}>
              Select account → X-token
            </button>
            <F label="X-Token" hint="auto-fills from select">
              <input value={xToken} onChange={e => setXToken(e.target.value)} placeholder="X-token" className="font-mono text-xs" />
            </F>
            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary" disabled={busy} onClick={() => call('card', { xToken })}>Get ABHA card</button>
              <button className="btn-secondary" disabled={busy} onClick={() => call('profile', { xToken })}>Get profile</button>
              <button className="btn-secondary" disabled={busy} onClick={async () => {
                setOut('…loading QR…');
                const j: any = await (await fetch('/api/abdm/m1/qr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ xToken }) })).json();
                setCardImg(j?.data ? `data:image/png;base64,${j.data}` : '');
                setOut(j?.error ? JSON.stringify(j, null, 2) : 'QR loaded — see image below');
              }}>Get QR</button>
            </div>
            {cardImg && (
              <div className="rounded-lg border border-mist-200 bg-white p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">ABHA card / QR</p>
                <img src={cardImg} alt="ABHA card" className="mx-auto max-w-full rounded-lg" />
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card
        title="Gateway response"
        subtitle="Raw payload from the ABDM sandbox"
        icon={<IconPulse className="h-4 w-4" />}
        actions={
          <>
            <button className="btn-ghost btn-xs" onClick={async () => setOut(JSON.stringify(await (await fetch('/api/abdm/bridge')).json(), null, 2))}>
              <IconShield className="h-3.5 w-3.5" /> Check bridge-services
            </button>
            <button className="btn-ghost btn-xs" onClick={() => { setOut(''); setAccounts([]); }}>
              <IconRefresh className="h-3.5 w-3.5" /> Clear
            </button>
          </>
        }
      >
        <JsonPanel data={out} label="Response body" />
      </Card>
    </div>
  );
}
