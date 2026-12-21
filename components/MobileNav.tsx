'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconDashboard, IconAbha, IconHip, IconHiu, IconNhcx, IconAdmin } from './icons';

const NAV = [
  { href: '/', label: 'Dashboard', icon: IconDashboard },
  { href: '/abha', label: 'M1 · ABHA', icon: IconAbha },
  { href: '/hip', label: 'M2 · HIP', icon: IconHip },
  { href: '/hiu', label: 'M3 · HIU', icon: IconHiu },
  { href: '/nhcx', label: 'M4 · NHCX', icon: IconNhcx },
  { href: '/admin', label: 'Facilities', icon: IconAdmin },
];

export default function MobileNav() {
  const path = usePathname();
  return (
    <nav className="scroll-y flex gap-1.5 overflow-x-auto border-b border-white/15 bg-nav px-4 pb-3 pt-2 lg:hidden">
      {NAV.map((n) => {
        const active = path === n.href;
        const Icon = n.icon;
        return (
          <Link
            key={n.href}
            href={n.href}
            className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition ${
              active ? 'bg-accent-500 text-white shadow-sm' : 'bg-white/10 text-brand-100 hover:bg-white/20 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
