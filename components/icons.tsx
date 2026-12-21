import React from 'react';

type P = { className?: string };
const S = (p: P) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: p.className ?? 'h-4 w-4',
  'aria-hidden': true,
});

export const IconDashboard = (p: P) => (<svg {...S(p)}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>);
export const IconAbha = (p: P) => (<svg {...S(p)}><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><circle cx="9" cy="11" r="2.2" /><path d="M5.8 16c.6-1.4 1.8-2.1 3.2-2.1s2.6.7 3.2 2.1M14.5 10h4M14.5 13.5h4" /></svg>);
export const IconHip = (p: P) => (<svg {...S(p)}><path d="M3 21V9.5L12 4l9 5.5V21" /><path d="M9 21v-5.5h6V21" /><path d="M12 8v3.5M10.25 9.75h3.5" /></svg>);
export const IconHiu = (p: P) => (<svg {...S(p)}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" /></svg>);
export const IconNhcx = (p: P) => (<svg {...S(p)}><path d="M4 6.5h16M4 12h16M4 17.5h10" /><circle cx="19" cy="17.5" r="2.5" /></svg>);
export const IconAdmin = (p: P) => (<svg {...S(p)}><path d="M4 20V9M9.5 20V4M15 20v-7M20.5 20v-11" /><path d="M2.5 20h19" /></svg>);
export const IconBridge = (p: P) => (<svg {...S(p)}><path d="M3 17V9M21 17V9" /><path d="M3 12h18M7.5 12v-2.5a4.5 4.5 0 0 1 9 0V12" /></svg>);
export const IconCallback = (p: P) => (<svg {...S(p)}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>);
export const IconPulse = (p: P) => (<svg {...S(p)}><path d="M3 12h4l2.5-7 4 14L16 12h5" /></svg>);
export const IconRefresh = (p: P) => (<svg {...S(p)}><path d="M20 11a8 8 0 0 0-14-4.5L3 9" /><path d="M3 4v5h5" /><path d="M4 13a8 8 0 0 0 14 4.5L21 15" /><path d="M21 20v-5h-5" /></svg>);
export const IconPlus = (p: P) => (<svg {...S(p)}><path d="M12 5v14M5 12h14" /></svg>);
export const IconCopy = (p: P) => (<svg {...S(p)}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>);
export const IconWarn = (p: P) => (<svg {...S(p)}><path d="M12 3.5 2.8 19a1.5 1.5 0 0 0 1.3 2.2h15.8A1.5 1.5 0 0 0 21.2 19L12 3.5Z" /><path d="M12 9.5v4.5M12 17.2v.2" /></svg>);
export const IconUsers = (p: P) => (<svg {...S(p)}><circle cx="9" cy="8" r="3.2" /><path d="M2.8 20c.7-3.6 3.2-5.5 6.2-5.5s5.5 1.9 6.2 5.5" /><path d="M16.5 11.2A3 3 0 1 0 16 5.4M18 20c-.2-1.6-.7-2.9-1.5-3.9 2.3.5 3.9 2 4.4 4.4" /></svg>);
export const IconKey = (p: P) => (<svg {...S(p)}><circle cx="8" cy="12" r="4" /><path d="M12 12h9M18 12v3M15.5 12v2" /></svg>);
export const IconShield = (p: P) => (<svg {...S(p)}><path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>);
export const IconClock = (p: P) => (<svg {...S(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5.2l3.2 1.9" /></svg>);
export const IconArrow = (p: P) => (<svg {...S(p)}><path d="M5 12h13M13 6l6 6-6 6" /></svg>);
