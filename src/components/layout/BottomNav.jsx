import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAV } from './nav';

export default function BottomNav({ alertCount }) {
  const location = useLocation();
  const isCurrent = (to) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[1100] border-t border-white/5 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-4">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end replace onClick={() => { if (isCurrent(to)) window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={({ isActive }) => `relative flex flex-col items-center gap-1 py-3 text-[11px] font-semibold transition ${isActive ? 'text-white' : 'text-muted-foreground'}`}>
            {({ isActive }) => (
              <>
                <span className={`absolute top-0 h-0.5 w-8 rounded-full transition ${isActive ? 'bg-primary' : 'bg-transparent'}`} />
                <span className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                  {to === '/alerts' && alertCount > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] text-white">{alertCount}</span>}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}