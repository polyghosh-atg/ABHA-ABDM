'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, Field, JsonPanel, Empty, Callout, SectionTitle } from '@/components/ui';
import { IconHiu, IconShield, IconRefresh, IconPulse, IconKey } from '@/components/icons';

export default function Hiu() {
  const [facs, setFacs] = useState<any[]>([]);
  const [fid, setFid] = useState('');
  const [data, setData] = useState<any>(null);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ abhaAddress: 'test@sbx', dateFrom: '2025-01-01', dateTo: '2026-12-31', consentId: '', requestId: '' });

  const S = (k: string) => ({ value: (f as any)[k], onChange: (e: any) => setF({ ...f, [k]: e.target.value }) } as any);

  const load = async (id?: string) => {
    const ov = await (await fetch('/api/admin' + (id ? `?facilityId=${id}` : ''))).json();
    setFacs(ov.facilities); if (id) setData(ov);
    if (!id && ov.facilities[0] && !fid) { setFid(ov.facilities[0].id); load(ov.facilities[0].id); }
  };
  useEffect(() => { load(); }, []);

  const call = async (action: string, body: any) => {
    setOut('…'); setBusy(true);
    try {
      const r = await fetch(`/api/abdm/hip/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      setOut(JSON.stringify(await r.json(), null, 2));
    } catch (e: any) { setOut('ERROR ' + e.message); }
    finally { setBusy(false); load(fid); }
  };

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Milestone 3 · Consumer"
        title="HIU — Consent, Data Request & Viewer"
        subtitle="Raise a consent as a doctor, watch the patient approve it in the PHR, then pull encrypted health information back for the unified viewer."
        actions={
          <>
            <select value={fid} onChange={e => { setFid(e.target.value); load(e.target.value); }} className="!w-auto">
              {facs.map(x => <option key={x.id} value={x.id}>{x.name} ({x.hiuId ?? x.hipId})</option>)}
            </select>
            <button className="btn-secondary" onClick={() => load(fid)}><IconRefresh className="h-4 w-4" /> Reload</button>
          </>
        }
      />

      <Callout tone="brand" title="Consent lifecycle">
        Doctor raises <b>consent/init</b> → patient approves in the PHR app → <b>on-notify</b> fires → <b>data-request</b> with a fresh keypair + nonce → remote HIPs push encrypted artefacts → decrypt into the viewer → <b>purge</b> data and keys on revoke or expiry.
      </Callout>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="1 · New consent request" subtitle="Raised against a patient's ABHA address" icon={<IconShield className="h-4 w-4" />}>
          <div className="space-y-4">
            <Field label="Patient ABHA address" hint="the @abha handle from the master index">
              <input {...S('abhaAddress')} className="font-mono" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="From"><input type="date" {...S('dateFrom')} /></Field>
              <Field label="To" hint="also used as dataEraseAt"><input type="date" {...S('dateTo')} /></Field>
            </div>
            <button className="btn-primary w-full" disabled={busy} onClick={() => call('consent-init', {
              facilityId: fid, abhaAddress: f.abhaAddress, dateFrom: f.dateFrom, dateTo: f.dateTo,
              consentId: f.consentId || undefined,
              payload: {
                requestId: crypto.randomUUID(), timestamp: new Date().toISOString(),
                consent: {
                  patient: { id: f.abhaAddress }, purpose: { text: 'CAREMGT' },
                  dataEraseAt: new Date(f.dateTo).toISOString(),
                  permission: { dateRange: { from: f.dateFrom, to: f.dateTo }, dataEraseAt: new Date(f.dateTo).toISOString() },
                },
              },
            })}>Send consent/init</button>
          </div>

          <div className="divider my-5" />
          <SectionTitle hint={`${data?.consents?.length ?? 0} consents`}>2 · Existing consents</SectionTitle>
          <div className="mt-3">
            {!data?.consents?.length ? (
              <Empty icon="◌" title="No consents yet" hint="Raise one above — the patient approves it in the PHR app." />
            ) : (
              <ul className="scroll-y max-h-80 space-y-2 pr-1">
                {data.consents.map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-bold text-brand-800">{c.consentId.slice(0, 8)}…</span>
                      <span className="flex items-center gap-1.5">
                        <span className="badge badge-brand">{c.status}</span>
                        {c.dataErased && <span className="badge badge-red">purged</span>}
                      </span>
                    </div>
                    <div className="mt-1 truncate font-mono text-[11px] text-ink-500">{c.abhaAddress}</div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button className="btn-secondary btn-xs" onClick={() => call('consent-status', { consentId: c.consentId })}>status</button>
                      <button className="btn-secondary btn-xs" onClick={() => call('consent-fetch', { consentId: c.consentId })}>fetch artefact</button>
                      <button className="btn-primary btn-xs" onClick={() => call('hi-request', {
                        consentId: c.consentId, requestId: crypto.randomUUID(),
                        dateRange: { from: c.dateFrom ?? f.dateFrom, to: c.dateTo ?? f.dateTo },
                        dataPushUrl: `${location.origin}/api/abdm/callback/data-push`,
                      })}>data-request</button>
                      <button className="btn-danger btn-xs" onClick={async () => {
                        await fetch('/api/admin', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'consent-status', id: c.id, status: 'REVOKED', dataErased: true }) });
                        load(fid);
                      }}>revoke + purge</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card title="3 · Manual lookup & data-request" subtitle="Work with a consent id directly" icon={<IconKey className="h-4 w-4" />}>
          <Field label="consentId" hint="paste from a consent notification">
            <input {...S('consentId')} placeholder="paste consentId" className="font-mono text-xs" />
          </Field>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button className="btn-secondary btn-xs" onClick={() => call('consent-status', { consentId: f.consentId })}>consent status</button>
            <button className="btn-secondary btn-xs" onClick={() => call('consent-fetch', { consentId: f.consentId })}>consent fetch</button>
            <button className="btn-secondary btn-xs" onClick={() => call('keypair', {})}>new keypair (preview)</button>
          </div>

          <div className="divider my-5" />
          <SectionTitle hint="decrypted records">Unified viewer</SectionTitle>
          <p className="mt-2 text-xs leading-relaxed text-ink-500">
            Remote HIPs push to <code className="code-chip">/api/abdm/callback/*</code> → <code className="code-chip">CallbackLog</code> → decrypt with the stored
            <code className="code-chip"> ConsentKey</code> → render. Until a live push arrives, use the HIP page “FHIR preview” to verify converters.
          </p>
          <div className="mt-3">
            {!data?.callbacks?.filter((c: any) => /data|hip|consent|notify/i.test(c.route)).length ? (
              <Empty icon="◌" title="No data pushes yet" hint="Artefacts will appear here once a remote HIP pushes them." />
            ) : (
              <ul className="scroll-y max-h-64 space-y-2 pr-1">
                {data.callbacks.filter((c: any) => /data|hip|consent|notify/i.test(c.route)).slice(0, 15).map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-white p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-[11px] font-bold text-brand-800">{c.route}</span>
                      <span className="shrink-0 text-[10px] text-ink-400">{new Date(c.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <pre className="mt-1.5 max-h-24 overflow-auto rounded bg-mist-50 p-2 font-mono text-[10px] text-ink-700">
                      {JSON.stringify(c.body).slice(0, 500)}
                    </pre>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      <Card title="Response" subtitle="Raw gateway payload from the last action" icon={<IconPulse className="h-4 w-4" />}>
        <JsonPanel data={out} />
      </Card>
    </div>
  );
}
