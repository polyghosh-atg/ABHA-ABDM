'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconDashboard, IconAbha, IconHip, IconHiu, IconNhcx, IconAdmin,
  IconPulse, IconBridge, IconShield,
} from './icons';

const NAV = [
  { href: '/', label: 'Dashboard', icon: IconDashboard, hint: 'Overview' },
  { href: '/abha', label: 'M1 · ABHA', icon: IconAbha, hint: 'Identity' },
  { href: '/hip', label: 'M2 · HIP', icon: IconHip, hint: 'Link & push' },
  { href: '/hiu', label: 'M3 · HIU', icon: IconHiu, hint: 'Consent & fetch' },
  { href: '/nhcx', label: 'M4 · NHCX', icon: IconNhcx, hint: 'Claims' },
  { href: '/admin', label: 'Facilities', icon: IconAdmin, hint: 'Master data' },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-nav shadow-nav lg:flex">
      {/* Brand — mirrors the ABDM navbar gradient */}
      <div className="flex items-center gap-3 border-b border-white/15 px-5 py-4">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent-500 text-white shadow-md shadow-black/20">
          <IconPulse className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-tight text-white">ABDM Console</div>
          <div className="truncate text-[11px] font-medium text-brand-100/80">LORDSSOFT · ABDM V3</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <div className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[.18em] text-brand-100/60">Milestones</div>
        {NAV.map((n) => {
          const active = path === n.href;
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150 ${
                active
                  ? 'bg-white/15 text-white shadow-sm ring-1 ring-inset ring-white/20'
                  : 'text-brand-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition ${
                active ? 'bg-accent-500 text-white shadow-sm' : 'bg-white/10 text-brand-100 group-hover:bg-white/20 group-hover:text-white'
              }`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{n.label}</span>
                <span className="block truncate text-[11px] text-brand-100/60">{n.hint}</span>
              </span>
              {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer status */}
      <div className="space-y-2 border-t border-white/15 p-4">
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 ring-1 ring-inset ring-white/15">
          <span className="h-2 w-2 shrink-0 animate-pulse2 rounded-full bg-emerald-400" />
          <div className="min-w-0 text-[11px] leading-tight">
            <div className="font-bold text-white">Sandbox online</div>
            <div className="text-brand-100/70">X-CM-ID: sbx</div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-1 text-[10px] text-brand-100/60">
          <IconShield className="h-3.5 w-3.5" />
          One bridgeUrl routes by HIP ID
        </div>
      </div>
    </aside>
  );
}
