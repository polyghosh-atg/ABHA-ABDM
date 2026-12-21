'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, Field, JsonPanel, Empty, Callout } from '@/components/ui';
import { IconNhcx, IconRefresh, IconPulse } from '@/components/icons';

const STATUSES = ['DRAFT', 'SENT', 'APPROVED', 'REJECTED', 'PAID'];

export default function Nhcx() {
  const [facs, setFacs] = useState<any[]>([]);
  const [fid, setFid] = useState('');
  const [data, setData] = useState<any>(null);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ type: 'ELIGIBILITY', claimId: '', payer: 'test-payer@sbx', patient: 'Test Patient', icd: 'J06.9', amount: '5000' });

  const S = (k: string) => ({ value: (f as any)[k], onChange: (e: any) => setF({ ...f, [k]: e.target.value }) } as any);

  const load = async (id?: string) => {
    const ov = await (await fetch('/api/admin' + (id ? `?facilityId=${id}` : ''))).json();
    setFacs(ov.facilities);
    if (id) setData(ov);
    if (!id && ov.facilities[0] && !fid) { setFid(ov.facilities[0].id); load(ov.facilities[0].id); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setBusy(true);
    try {
      const fhir = {
        resourceType: 'Claim', status: 'active', type: { text: f.type },
        patient: { display: f.patient },
        diagnosis: [{ diagnosisCodeableConcept: { text: f.icd } }],
        total: { value: Number(f.amount) },
      };
      const r = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'nhcx', facilityId: fid, type: f.type,
          claimId: f.claimId || `CLM-${Date.now()}`, payer: f.payer, fhir,
        }),
      });
      setOut(JSON.stringify(await r.json(), null, 2));
      load(fid);
    } finally { setBusy(false); }
  };

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Milestone 4 · Payer"
        title="NHCX — Claims & Eligibility"
        subtitle="National Health Claims Exchange: coverage eligibility, pre-authorisation, claim submission and payment notices on a separate sandbox."
        actions={
          <>
            <select value={fid} onChange={e => { setFid(e.target.value); load(e.target.value); }} className="!w-auto">
              {facs.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <button className="btn-secondary" onClick={() => load(fid)}><IconRefresh className="h-4 w-4" /> Reload</button>
          </>
        }
      />

      <Callout tone="amber" title="Separate track — needs M1 in production">
        Sandbox <code>hcxsbx</code> reuses the ABDM client id but has its own registration. Coverage → Preauth → Claim → Payment notice, per-facility participant (HFR).
        Needs ICD-10 codes, scheme package codes and per-payer documentation. Queries reprocess an existing claim — never create a new one.
      </Callout>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="New claim / eligibility / preauth" subtitle="Builds a FHIR Claim resource" icon={<IconNhcx className="h-4 w-4" />}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Type">
              <select {...S('type')}>{['ELIGIBILITY', 'PREAUTH', 'CLAIM', 'PAYMENT'].map(t => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Claim ID" hint="blank = auto-generated"><input {...S('claimId')} className="font-mono" /></Field>
            <Field label="Payer"><input {...S('payer')} className="font-mono" /></Field>
            <Field label="Patient"><input {...S('patient')} /></Field>
            <Field label="ICD-10"><input {...S('icd')} className="font-mono uppercase" /></Field>
            <Field label="Amount" hint="₹"><input {...S('amount')} className="font-mono" /></Field>
          </div>
          <button className="btn-primary mt-4 w-full" onClick={save} disabled={busy}>Save {f.type}</button>
        </Card>

        <Card title="Queue" subtitle={`${data?.claims?.length ?? 0} claims for this facility`} icon={<IconPulse className="h-4 w-4" />}>
          {!data?.claims?.length ? (
            <Empty icon="◌" title="Queue is empty" hint="Save a claim on the left to start tracking its lifecycle." />
          ) : (
            <ul className="scroll-y max-h-96 space-y-2 pr-1">
              {data.claims.map((c: any) => (
                <li key={c.id} className="rounded-lg border border-mist-200 bg-white p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-bold text-brand-800">{c.claimId}</span>
                    <span className="badge badge-brand">{c.status}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-ink-500">{c.type} · {c.payer}</div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {STATUSES.map(s => (
                      <button
                        key={s}
                        className={`btn-xs ${c.status === s ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={async () => {
                          await fetch('/api/admin', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'nhcx-status', id: c.id, status: s }) });
                          load(fid);
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Response" subtitle="Raw payload from the last action" icon={<IconPulse className="h-4 w-4" />}>
        <JsonPanel data={out} />
      </Card>
    </div>
  );
}
