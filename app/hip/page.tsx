'use client';
import { useEffect, useState } from 'react';
import { PageHeader, Card, Field, JsonPanel, Empty, Callout, SectionTitle } from '@/components/ui';
import { IconHip, IconUsers, IconKey, IconRefresh, IconPulse, IconShield } from '@/components/icons';

export default function Hip() {
  const [facs, setFacs] = useState<any[]>([]);
  const [fid, setFid] = useState('');
  const [data, setData] = useState<any>(null);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', abhaNumber: '', abhaAddress: '', mobile: '', mrn: '', lab: '', rad: '', visit: 'OPD-2026-001' });

  const load = async (id?: string) => {
    const ov = await (await fetch('/api/admin' + (id ? `?facilityId=${id}` : ''))).json();
    setFacs(ov.facilities);
    if (id) setData(ov);
    if (!id && ov.facilities[0] && !fid) { setFid(ov.facilities[0].id); load(ov.facilities[0].id); }
  };
  useEffect(() => { load(); }, []);

  const call = async (action: string, body: any) => {
    setOut('…'); setBusy(true);
    try {
      const r = await fetch(`/api/abdm/hip/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      setOut(JSON.stringify(await r.json(), null, 2));
    } catch (e: any) { setOut('ERROR ' + e.message); }
    finally { setBusy(false); }
  };

  const addPatient = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'patient', facilityId: fid, name: form.name || 'Test Patient',
          abhaNumber: form.abhaNumber || null, abhaAddress: form.abhaAddress || null, mobile: form.mobile || null,
          systemIds: { HIS: form.mrn || 'MRN-001', LIMS: form.lab || 'LAB-001', RIS: form.rad || 'RAD-001' },
        }),
      });
      setOut(JSON.stringify(await r.json(), null, 2));
      load(fid);
    } finally { setBusy(false); }
  };

  const addContext = async (patientId: string) => {
    const fac = facs.find(f => f.id === fid);
    const his = fac?.systems?.find((s: any) => s.type === 'HIS');
    const r = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'context', facilityId: fid, patientId, systemId: his?.id || null,
        reference: form.visit, display: `Visit ${form.visit}`,
      }),
    });
    setOut(JSON.stringify(await r.json(), null, 2));
    load(fid);
  };

  const S = (k: string) => ({ value: (form as any)[k], onChange: (e: any) => setForm({ ...form, [k]: e.target.value }), placeholder: k } as any);
  const fac = facs.find(f => f.id === fid);

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Milestone 2 · Provider"
        title="HIP — Master Index, Linking & FHIR Push"
        subtitle="Map an ABHA to every clinical system in the facility, then link each care-context so records can flow to a consenting HIU."
        actions={
          <>
            <select value={fid} onChange={e => { setFid(e.target.value); load(e.target.value); }} className="!w-auto">
              {facs.map(f => <option key={f.id} value={f.id}>{f.name} ({f.hipId})</option>)}
            </select>
            <button className="btn-secondary" onClick={() => load(fid)}><IconRefresh className="h-4 w-4" /> Reload</button>
          </>
        }
      />

      <Callout tone="brand" title="How this works">
        Master index first — ABHA → MRN / LAB / RAD per facility. One <code>link/carecontext</code> call per visit, report or study. Multi-software facilities keep one patient row with a map of per-system identifiers.
      </Callout>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Patient form */}
        <Card title="1 · Add patient to master index" subtitle="One row per ABHA per facility" icon={<IconUsers className="h-4 w-4" />}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><input {...S('name')} /></Field>
            <Field label="Mobile"><input {...S('mobile')} className="font-mono" /></Field>
            <Field label="ABHA number"><input {...S('abhaNumber')} className="font-mono" /></Field>
            <Field label="ABHA address"><input {...S('abhaAddress')} className="font-mono" /></Field>
            <Field label="HIS / MRN"><input {...S('mrn')} className="font-mono" /></Field>
            <Field label="LIMS / LAB"><input {...S('lab')} className="font-mono" /></Field>
            <Field label="RIS / RAD"><input {...S('rad')} className="font-mono" /></Field>
            <Field label="Visit reference"><input {...S('visit')} className="font-mono" /></Field>
          </div>
          <button className="btn-primary mt-4" onClick={addPatient} disabled={busy}>Save patient</button>

          <div className="divider my-5" />
          <SectionTitle hint={`${data?.patients?.length ?? 0} patients`}>Patients in master index</SectionTitle>
          <div className="mt-3">
            {!data?.patients?.length ? (
              <Empty icon="◌" title="No patients yet" hint="Fill the form above and save the first patient for this facility." />
            ) : (
              <ul className="scroll-y max-h-72 space-y-2 pr-1">
                {data.patients.map((p: any) => (
                  <li key={p.id} className="rounded-lg border border-mist-200 bg-white p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-brand-900">{p.name}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {p.abhaNumber && <span className="code-chip">{p.abhaNumber}</span>}
                          {Object.entries(p.systemIds ?? {}).map(([k, v]) => (
                            <span key={k} className="chip"><b className="font-bold">{k}</b> {String(v)}</span>
                          ))}
                        </div>
                      </div>
                      <button className="btn-secondary btn-xs shrink-0" onClick={() => addContext(p.id)}>+ visit {form.visit}</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Care contexts + FHIR */}
        <Card title="2 · Care-contexts & FHIR push" subtitle="Link each visit, preview converted bundles" icon={<IconKey className="h-4 w-4" />}>
          <SectionTitle hint={`${data?.contexts?.length ?? 0} records`}>Care-contexts</SectionTitle>
          <div className="mt-3">
            {!data?.contexts?.length ? (
              <Empty icon="◌" title="No care-contexts" hint="Add a patient, then use “+ visit” to create one." />
            ) : (
              <ul className="scroll-y max-h-64 space-y-2 pr-1">
                {data.contexts.map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-bold text-brand-800">{c.reference}</span>
                      <span className={`badge ${c.linked ? 'badge-green' : 'badge-slate'}`}>{c.linked ? 'linked' : 'pending'}</span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-ink-500">{c.display} · {c.patient?.name}</div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button className="btn-primary btn-xs" onClick={() => call('link', {
                        patientAbha: c.patient?.abhaAddress,
                        careContext: { patientReference: c.reference, careContextReference: c.reference, display: c.display },
                      })}>link/carecontext</button>
                      <button className="btn-secondary btn-xs" onClick={async () => {
                        await fetch('/api/admin', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'context-linked', id: c.id, linked: !c.linked }) });
                        load(fid);
                      }}>toggle linked</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="divider my-5" />
          <SectionTitle hint="per system">3 · FHIR + encryption preview</SectionTitle>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['HIS', 'LIMS', 'RIS', 'PHARMACY'].map(s => (
              <button key={s} className="btn-secondary btn-xs" onClick={() => call('push-demo', { system: s, rows: [{ display: `${s}-demo ${form.visit}` }] })}>{s}</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button className="btn-secondary btn-xs" onClick={() => call('generate-token', { abhaAddress: form.abhaAddress || 'test@sbx', hipId: fac?.hipId })}>generate-token</button>
            <button className="btn-secondary btn-xs" onClick={() => call('on-discover', { note: 'respond to PHR discover — see CallbackLog for incoming' })}>on-discover (sample)</button>
          </div>
        </Card>
      </div>

      <Card title="Gateway / database response" subtitle="Raw payload from the last action" icon={<IconPulse className="h-4 w-4" />}>
        <JsonPanel data={out} />
      </Card>
    </div>
  );
}
