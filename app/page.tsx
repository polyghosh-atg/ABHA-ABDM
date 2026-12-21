'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader, Card, Stat, JsonPanel, Empty, StatusDot, Callout } from '@/components/ui';
import {
  IconPulse, IconAdmin, IconCallback, IconBridge, IconRefresh, IconArrow,
  IconAbha, IconHip, IconHiu, IconNhcx,
} from '@/components/icons';

type Overview = { facilities: any[]; callbacks: any[] };

const STEPS = [
  { icon: IconBridge, label: 'Bridge services', hint: 'Link HIP + HIU in the ABDM portal so services[] is populated.', href: '/abha' },
  { icon: IconAbha, label: 'M1 · ABHA', hint: 'Create a test ABHA on the sandbox — no real Aadhaar needed.', href: '/abha' },
  { icon: IconHip, label: 'M2 · HIP', hint: 'Add patient to master index, create care-contexts, then link.', href: '/hip' },
  { icon: IconHiu, label: 'M3 · HIU', hint: 'Raise consent, request data, watch callbacks arrive.', href: '/hiu' },
  { icon: IconNhcx, label: 'M4 · NHCX', hint: 'Eligibility → preauth → claim → payment notice.', href: '/nhcx' },
];

export default function Home() {
  const [ov, setOv] = useState<Overview | null>(null);
  const [bridge, setBridge] = useState<any>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const refreshBridge = async () => {
    setBusy(true);
    try { setBridge(await (await fetch('/api/abdm/bridge')).json()); }
    catch (e: any) { setErr(String(e)); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    fetch('/api/admin').then(r => r.json()).then(setOv).catch(e => setErr(String(e)));
    refreshBridge();
  }, []);

  const services = bridge?.services ?? bridge?.data?.services;
  const linked = (services?.length ?? 0) > 0;
  const systems = ov?.facilities?.reduce((n: number, f: any) => n + (f.systems?.length ?? 0), 0) ?? 0;

  return (
    <div className="stack">
      <PageHeader
        eyebrow="Operations Dashboard"
        title="ABDM Sandbox Overview"
        subtitle="Live status across identity, care-context linking, consent and claims for every facility in the master index."
        actions={
          <>
            <button className="btn-secondary" onClick={refreshBridge} disabled={busy}>
              <IconRefresh className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
              Re-check bridge
            </button>
            <Link href="/admin" className="btn-accent">
              Manage facilities <IconArrow className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {err && (
        <Callout tone="rose" title="Database error">
          {err} — is Postgres running? Check <code>DATABASE_URL</code> in <code>.env</code>.
        </Callout>
      )}

      {/* Stats */}
      <div className="grid-auto animate-fade-up">
        <Stat label="Facilities" value={ov?.facilities?.length ?? '…'} hint="Branches in master index" icon={<IconAdmin className="h-4 w-4" />} href="/admin" />
        <Stat label="Software systems" value={ov ? systems : '…'} hint="HIS · LIMS · RIS · PHARMACY" tone="accent" icon={<IconPulse className="h-4 w-4" />} />
        <Stat label="Callbacks (50)" value={ov?.callbacks?.length ?? '…'} hint="Async ABDM events received" tone="amber" icon={<IconCallback className="h-4 w-4" />} href="/admin#callbacks" />
        <Stat
          label="Bridge services"
          value={bridge ? (linked ? services.length : '0') : '…'}
          hint={linked ? 'HIP + HIU linked' : 'Link HIP/HIU in portal'}
          tone={linked ? 'green' : 'amber'}
          icon={<IconBridge className="h-4 w-4" />}
        />
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          {/* Checklist */}
          <Card
            title="Sandbox → production checklist"
            subtitle="Any two milestones unlock the exit path"
            icon={<IconArrow className="h-4 w-4" />}
            actions={<button className="btn-ghost btn-xs" onClick={refreshBridge} disabled={busy}><IconRefresh className="h-3.5 w-3.5" /> Re-check</button>}
          >
            <ol className="space-y-2.5">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <li key={s.label}>
                    <Link href={s.href} className="group flex items-start gap-3 rounded-lg border border-mist-200 bg-white p-3 transition-all hover:border-brand-300 hover:bg-brand-50/50 hover:shadow-sm">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-brand-600 text-white transition group-hover:bg-accent-500">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-mist-400">0{i + 1}</span>
                          <span className="text-sm font-semibold text-brand-900 group-hover:text-accent-700">{s.label}</span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">{s.hint}</span>
                      </span>
                      <IconArrow className="mt-2 h-4 w-4 shrink-0 text-mist-400 transition group-hover:translate-x-0.5 group-hover:text-accent-500" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </Card>

          {/* Facilities table */}
          <Card title="Facilities" subtitle="One row per branch — HFR, HIP and HIU identifiers" icon={<IconAdmin className="h-4 w-4" />} actions={<Link href="/admin" className="btn-ghost btn-xs">Manage <IconArrow className="h-3.5 w-3.5" /></Link>}>
            {!ov ? (
              <div className="space-y-2">{[0, 1, 2].map(i => <div key={i} className="h-11 animate-pulse rounded-lg bg-mist-100" />)}</div>
            ) : ov.facilities.length === 0 ? (
              <Empty title="No facilities yet" hint="Add one from the Facilities page to start linking care-contexts." />
            ) : (
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr><th>Name</th><th>HIP / HFR</th><th>HIU</th><th>Systems</th></tr>
                  </thead>
                  <tbody>
                    {ov.facilities.map((f: any) => (
                      <tr key={f.id}>
                        <td className="px-3 py-2.5 font-semibold text-brand-900">{f.name}</td>
                        <td className="px-3 py-2.5"><span className="code-chip">{f.hipId}</span></td>
                        <td className="px-3 py-2.5"><span className="code-chip">{f.hiuId ?? '—'}</span></td>
                        <td className="px-3 py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {f.systems?.map((s: any) => <span key={s.id} className="chip">{s.type}</span>)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          {/* Bridge status */}
          <Card
            title="Bridge services"
            subtitle="GET /api/hiecm/gateway/v3/bridge-services"
            icon={<IconBridge className="h-4 w-4" />}
            actions={<StatusDot tone={linked ? 'green' : 'amber'} label={linked ? 'Linked' : 'Awaiting link'} />}
          >
            {!linked && (
              <Callout tone="amber" title="Action required">
                <code>services</code> is empty. Go to <b>hspsbx.abdm.gov.in</b> → facility <code>IN1910027023</code> → <b>Software Linkage</b> → link <code>SBXID_039019</code> as HIP and HIU. Then re-check.
              </Callout>
            )}
            <JsonPanel data={bridge} label="Raw response" />
          </Card>

          {/* Recent callbacks */}
          <Card title="Recent callbacks" subtitle="Acknowledged with 202 immediately" icon={<IconCallback className="h-4 w-4" />} actions={<Link href="/admin#callbacks" className="btn-ghost btn-xs">All <IconArrow className="h-3.5 w-3.5" /></Link>}>
            {!ov?.callbacks?.length ? (
              <Empty icon="↻" title="No callbacks yet" hint="Incoming ABDM events land here as soon as a care-context is linked." />
            ) : (
              <ul className="space-y-1.5">
                {ov.callbacks.slice(0, 8).map((c: any) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 rounded px-2 py-1.5 transition hover:bg-mist-50">
                    <span className="truncate font-mono text-[11px] font-medium text-brand-800">{c.route}</span>
                    <span className="shrink-0 text-[11px] text-ink-400">{new Date(c.createdAt).toLocaleTimeString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
