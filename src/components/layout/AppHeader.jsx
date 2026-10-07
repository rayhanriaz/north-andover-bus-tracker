import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import DemoBadge from '@/components/transit/DemoBadge';
import { NAV } from './nav';
import { Image } from '@/components/ui/image';

const LOGO = 'https://media.base44.com/images/public/6ab5dcbfe866793c518dcd76/698c2878e_ChatGPTImageSep27202612_02_39PM.png';

export default function AppHeader({ demo, alertCount }) {
  return (
    <header className="pt-[env(safe-area-inset-top)] sticky top-0 z-[1100] border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-3">
          <Image src={LOGO} alt="NORA" className="h-9 w-9 rounded-xl" />
          <div className="leading-tight">
            <div className="font-display text-[15px] font-extrabold tracking-tight">NORA</div>
            <div className="text-[11px] text-muted-foreground">North Andover Route Assistant</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end className={({ isActive }) => `relative rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-white text-black' : 'text-muted-foreground hover:text-white'}`}>
              {n.label}
              {n.to === '/alerts' && alertCount > 0 && <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-white">{alertCount}</span>}
            </NavLink>
          ))}
        </nav>
        {demo && <DemoBadge />}
      </div>
    </header>
  );
}