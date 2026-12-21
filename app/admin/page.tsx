'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader, Card, Field, JsonPanel, Empty, StatusDot, Callout, SectionTitle } from '@/components/ui';
import {
  IconAdmin, IconPlus, IconRefresh, IconUsers, IconKey, IconCallback,
  IconArrow, IconPulse, IconShield, IconClock,
} from '@/components/icons';

export default function Admin() {
  const [ov, setOv] = useState<any>(null);
  const [fid, setFid] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [nf, setNf] = useState({ name: '', hfrId: '', hipId: '', hiuId: '' });

  const load = async (id?: string) => {
    const target = id ?? fid;
    const r = await (await fetch('/api/admin' + (target ? `?facilityId=${target}` : ''))).json();
    setOv(r);
    if (r.facilities?.length && !fid && !id) { setFid(r.facilities[0].id); load(r.facilities[0].id); }
  };
  useEffect(() => { load(); }, []);

  const pick = (id: string) => { setFid(id); load(id); };

  const addFacility = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'facility', ...nf, withSystems: true }),
      });
      setOut(JSON.stringify(await r.json(), null, 2));
      setNf({ name: '', hfrId: '', hipId: '', hiuId: '' });
      load();
    } finally { setBusy(false); }
  };

  const F = (k: string) => ({
    value: (nf as any)[k],
    onChange: (e: any) => setNf({ ...nf, [k]: e.target.value }),
    placeholder: k === 'name' ? 'Facility name' : k === 'hfrId' ? 'HFR id' : k === 'hipId' ? 'HIP id' : 'HIU id (optional)',
  } as any);

  const cur = ov?.facilities?.find((x: any) => x.id === fid);
  const totalSystems = ov?.facilities?.reduce((n: number, f: any) => n + (f.systems?.length ?? 0), 0) ?? 0;

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Master Data"
        title="Facilities & Data"
        subtitle="Register facilities, wire up their clinical software systems, and monitor every asynchronous callback ABDM delivers to your bridge."
        actions={
          <button className="btn-secondary" onClick={() => load()}>
            <IconRefresh className="h-4 w-4" /> Refresh
          </button>
        }
      />

      {/* Facility picker + create */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Facilities"
          subtitle={`${ov?.facilities?.length ?? 0} registered · ${totalSystems} systems`}
          icon={<IconAdmin className="h-4 w-4" />}
          className="lg:col-span-1"
        >
          {!ov ? (
            <div className="space-y-2">{[0, 1].map(i => <div key={i} className="h-14 animate-pulse rounded-lg bg-mist-100" />)}</div>
          ) : ov.facilities.length === 0 ? (
            <Empty icon="◇" title="No facilities yet" hint="Register the first one using the form on the right." />
          ) : (
            <ul className="space-y-2">
              {ov.facilities.map((f: any, i: number) => {
                const active = f.id === fid;
                // ABDM alternates feature-card washes: navy-tint / navy->rust gradient
                const wash = i % 2 === 0 ? 'bg-brand-50/60' : 'bg-feature';
                return (
                  <li key={f.id}>
                    <button
                      onClick={() => pick(f.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-all ${
                        active
                          ? 'border-brand-600 bg-brand-50 shadow-sm ring-1 ring-brand-300'
                          : `${wash} border-mist-200 hover:border-brand-300 hover:shadow-sm`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-bold text-brand-900">{f.name}</span>
                        {active && <span className="h-2 w-2 shrink-0 rounded-full bg-accent-500" />}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <span className="code-chip">{f.hipId}</span>
                        <span className="chip">HFR {f.hfrId}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {f.systems?.map((s: any) => <span key={s.id} className="chip">{s.type}</span>)}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card
          title="Register a facility"
          subtitle="Auto-creates HIS · LIMS · RIS · PHARMACY"
          icon={<IconPlus className="h-4 w-4" />}
          className="lg:col-span-2"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Facility name" className="sm:col-span-2">
              <input {...F('name')} />
            </Field>
            <Field label="HFR id" hint="Health facility registry identifier">
              <input {...F('hfrId')} className="font-mono" />
            </Field>
            <Field label="HIP id" hint="Health information provider id">
              <input {...F('hipId')} className="font-mono" />
            </Field>
            <Field label="HIU id" hint="Health information user id (optional)">
              <input {...F('hiuId')} className="font-mono" />
            </Field>
            <div className="flex items-end">
              <button className="btn-accent w-full" onClick={addFacility} disabled={busy || !nf.name || !nf.hfrId || !nf.hipId}>
                <IconPlus className="h-4 w-4" /> Add facility
              </button>
            </div>
          </div>

          {cur && (
            <div className="mt-5 rounded-lg border border-mist-200 bg-mist-50 p-4">
              <SectionTitle hint="currently selected">Selected · {cur.name}</SectionTitle>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                {[
                  ['HFR id', cur.hfrId], ['HIP id', cur.hipId], ['HIU id', cur.hiuId ?? '—'],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-400">{k}</dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-brand-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {cur.systems?.map((s: any) => <span key={s.id} className="chip">{s.type} · {s.name}</span>)}
              </div>
              <Link href="/hip" className="btn-secondary btn-xs mt-3">
                Manage patients <IconArrow className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </Card>
      </div>

      {/* Data panels */}
      {fid && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Patients" subtitle={`${ov?.patients?.length ?? 0} in master index`} icon={<IconUsers className="h-4 w-4" />}>
            {!ov?.patients?.length ? (
              <Empty icon="◌" title="No patients" hint="Add patients and their system identifiers from the M2 · HIP page." />
            ) : (
              <ul className="scroll-y max-h-72 space-y-1.5 pr-1">
                {ov.patients.map((p: any) => (
                  <li key={p.id} className="rounded-lg border border-mist-200 bg-mist-50 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-brand-900">{p.name}</span>
                      {p.abhaNumber && <span className="code-chip shrink-0">{p.abhaNumber}</span>}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {Object.entries(p.systemIds ?? {}).map(([k, v]) => (
                        <span key={k} className="chip"><b className="font-bold">{k}</b> {String(v)}</span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Care-contexts" subtitle={`${ov?.contexts?.length ?? 0} linked records`} icon={<IconKey className="h-4 w-4" />}>
            {!ov?.contexts?.length ? (
              <Empty icon="◌" title="No care-contexts" hint="One link/carecontext call per visit, report or study." />
            ) : (
              <ul className="scroll-y max-h-72 space-y-1.5 pr-1">
                {ov.contexts.map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-mist-50 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-semibold text-brand-800">{c.reference}</span>
                      <span className={`badge ${c.linked ? 'badge-green' : 'badge-slate'}`}>
                        {c.linked ? 'linked' : 'pending'}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-ink-500">{c.display} · {c.patient?.name}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Consents & Claims" subtitle={`${ov?.consents?.length ?? 0} consents · ${ov?.claims?.length ?? 0} claims`} icon={<IconShield className="h-4 w-4" />}>
            {!ov?.consents?.length && !ov?.claims?.length ? (
              <Empty icon="◌" title="Nothing recorded" hint="Consents appear once a HIU request is raised; claims from M4 · NHCX." />
            ) : (
              <ul className="scroll-y max-h-72 space-y-1.5 pr-1">
                {ov.consents?.map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-mist-50 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-semibold text-brand-800">{c.consentId?.slice(0, 8)}…</span>
                      <span className="badge badge-brand">{c.status}</span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-ink-500">{c.abhaAddress} {c.dataErased ? '· purged' : ''}</div>
                  </li>
                ))}
                {ov.claims?.map((c: any) => (
                  <li key={c.id} className="rounded-lg border border-mist-200 bg-mist-50 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-brand-900">{c.claimId}</span>
                      <span className="badge badge-slate">{c.status}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-ink-500">{c.type}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {/* Callbacks */}
      <Card
        title="Callback log"
        subtitle="Every async ABDM callback lands here — monitor per facility. ABDM never resends a lost consent notification."
        icon={<IconCallback className="h-4 w-4" />}
        actions={
          <>
            <StatusDot tone={(ov?.callbacks?.length ?? 0) > 0 ? 'green' : 'slate'} label={`${ov?.callbacks?.length ?? 0} events`} />
            <button className="btn-ghost btn-xs" onClick={() => load()}><IconRefresh className="h-3.5 w-3.5" /> Refresh</button>
          </>
        }
      >
        {!ov?.callbacks?.length ? (
          <Empty icon="↻" title="No callbacks received" hint="Once a care-context is linked, ABDM will start pushing events to your bridge URL." />
        ) : (
          <ul className="space-y-2">
            {ov.callbacks.map((c: any) => (
              <li key={c.id}>
                <details className="group overflow-hidden rounded-lg border border-mist-200 transition hover:border-brand-200">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-mist-50 px-3.5 py-2.5 transition group-hover:bg-mist-100">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <IconClock className="h-3.5 w-3.5 shrink-0 text-ink-400" />
                      <span className="truncate font-mono text-xs font-bold text-brand-800">{c.route}</span>
                      {c.hipId && <span className="chip hidden sm:inline-flex">{c.hipId}</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-[11px] text-ink-400">req {c.requestId?.slice(0, 8) ?? '—'}</span>
                      <span className="text-[11px] text-ink-400">{new Date(c.createdAt).toLocaleString()}</span>
                    </span>
                  </summary>
                  <pre className="max-h-48 overflow-auto border-t border-mist-200 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-ink-700">
                    {JSON.stringify(c.body, null, 2)}
                  </pre>
                </details>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {out && (
        <Card title="Latest response" icon={<IconPulse className="h-4 w-4" />}>
          <JsonPanel data={out} />
        </Card>
      )}
    </div>
  );
}
