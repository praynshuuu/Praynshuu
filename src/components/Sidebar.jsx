import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  IconHome,
  IconBoard,
  IconSequence,
  IconPhone,
  IconMail,
  IconLogout,
} from './icons.jsx';
import { useData } from '../context/DataContext.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', Icon: IconHome, end: true },
  { to: '/pipeline', label: 'Pipeline', Icon: IconBoard },
  { to: '/sequences', label: 'Sequences', Icon: IconSequence },
  { to: '/calling', label: 'Cold Calling', Icon: IconPhone },
  { to: '/emails', label: 'Email Rotation', Icon: IconMail },
];

export default function Sidebar({ open, onClose }) {
  const { disconnect } = useData();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed z-40 flex h-full w-60 flex-col border-r border-ink-700/70 bg-ink-900 transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent text-sm font-bold">
            R
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">Restoration CRM</p>
            <p className="text-[11px] text-ink-500">Cold Outreach</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent-soft text-white'
                    : 'text-ink-400 hover:bg-ink-800 hover:text-white'
                }`
              }
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={disconnect}
          className="m-3 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-400 transition-colors hover:bg-ink-800 hover:text-white"
        >
          <IconLogout />
          Disconnect
        </button>
      </aside>
    </>
  );
}
