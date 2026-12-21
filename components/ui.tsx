'use client';
import React from 'react';

/* ---------------- Page header ---------------- */
export function PageHeader({
  eyebrow, title, subtitle, actions,
}: {
  eyebrow?: string; title: string; subtitle?: React.ReactNode; actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 animate-fade-up">
      <div className="min-w-0">
        {eyebrow && <div className="rule-title mb-2">{eyebrow}</div>}
        <h1 className="text-2xl font-bold tracking-tight text-brand-800 sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- Card ---------------- */
export function Card({
  title, subtitle, icon, actions, children, className = '', bodyClass = 'card-pad',
}: {
  title?: React.ReactNode; subtitle?: React.ReactNode; icon?: React.ReactNode;
  actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string;
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-mist-200 bg-mist-100/70 px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-brand-600 text-white shadow-sm">{icon}</span>}
            <div className="min-w-0">
              {title && <h2 className="truncate text-sm font-bold text-brand-900">{title}</h2>}
              {subtitle && <p className="truncate text-xs text-ink-500">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

/* ---------------- Stat tile ---------------- */
export function Stat({
  label, value, hint, icon, tone = 'brand', href,
}: {
  label: string; value: React.ReactNode; hint?: React.ReactNode;
  icon?: React.ReactNode; tone?: 'brand' | 'green' | 'amber' | 'slate' | 'accent';
  href?: string;
}) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-700 ring-brand-100',
    green: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    slate: 'bg-mist-100 text-ink-600 ring-mist-200',
    accent: 'bg-accent-50 text-accent-600 ring-accent-100',
  };
  const inner = (
    <div className="card card-hover card-pad group relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">{label}</div>
          <div className="mt-1.5 truncate text-2xl font-bold tracking-tight text-brand-800">{value}</div>
          {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
        </div>
        {icon && <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 ${tones[tone]}`}>{icon}</span>}
      </div>
    </div>
  );
  return href ? <a href={href} className="block rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25">{inner}</a> : inner;
}

/* ---------------- Field ---------------- */
export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-ink-400">{hint}</span>}
    </label>
  );
}

/* ---------------- Section title ---------------- */
export function SectionTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <h3 className="text-sm font-bold text-brand-900">{children}</h3>
      {hint && <span className="text-xs text-ink-400">{hint}</span>}
    </div>
  );
}

/* ---------------- Empty state ---------------- */
export function Empty({ icon = '◇', title, hint }: { icon?: React.ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-mist-300 bg-mist-50 px-4 py-8 text-center">
      <div className="text-xl text-mist-400">{icon}</div>
      <div className="text-sm font-medium text-ink-600">{title}</div>
      {hint && <div className="max-w-sm text-xs text-ink-400">{hint}</div>}
    </div>
  );
}

/* ---------------- JSON output panel ---------------- */
export function JsonPanel({ data, label = 'Response', tone = 'dark' }: { data: any; label?: string; tone?: 'dark' | 'light' }) {
  const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  const isEmpty = !text || text === '{}' || text === 'null';
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">{label}</span>
        {!isEmpty && (
          <button
            className="btn-ghost btn-xs"
            onClick={() => { try { navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ } }}
          >
            Copy
          </button>
        )}
      </div>
      {isEmpty ? (
        <Empty icon="⌘" title="Nothing yet" hint="Actions you trigger will show their raw gateway payload here." />
      ) : tone === 'dark' ? (
        <pre className="pre-json max-h-96">{text}</pre>
      ) : (
        <pre className="max-h-96 overflow-auto rounded-md border border-mist-200 bg-mist-50 p-4 font-mono text-[11.5px] leading-relaxed text-ink-700">
          {text}
        </pre>
      )}
    </div>
  );
}

/* ---------------- Callout ---------------- */
export function Callout({ tone = 'amber', title, children }: { tone?: 'amber' | 'brand' | 'rose' | 'emerald'; title?: string; children: React.ReactNode }) {
  const tones: Record<string, string> = {
    amber: 'bg-accent-50 border-accent-200 text-accent-900',
    brand: 'bg-brand-50 border-brand-200 text-brand-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-900',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  };
  return (
    <div className={`rounded-lg border-l-4 border border-l-current p-4 text-sm ${tones[tone]}`}>
      {title && <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider opacity-80">{title}</div>}
      <div className="leading-relaxed [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:space-y-1.5 [&_b]:font-semibold [&_code]:rounded [&_code]:bg-white/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px]">
        {children}
      </div>
    </div>
  );
}

/* ---------------- Segmented control ---------------- */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-md border border-mist-200 bg-mist-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded px-3 py-1.5 text-xs font-semibold transition ${
            value === o.value ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-500 hover:text-brand-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Status dot ---------------- */
export function StatusDot({ tone = 'slate', label }: { tone?: 'green' | 'amber' | 'red' | 'slate' | 'brand'; label?: string }) {
  const colors: Record<string, string> = {
    green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-rose-500',
    slate: 'bg-slate-400', brand: 'bg-brand-600',
  };
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-ink-600">
      <span className={`h-2 w-2 rounded-full ${colors[tone]} ${tone === 'green' ? 'animate-pulse2' : ''}`} />
      {label}
    </span>
  );
}
