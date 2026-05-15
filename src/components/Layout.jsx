import React, { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import QuickAddLead from './QuickAddLead.jsx';
import { useData } from '../context/DataContext.jsx';
import { IconRefresh, IconPlus } from './icons.jsx';

export default function Layout({ title, children }) {
  const [navOpen, setNavOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const { refresh, busy } = useData();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-ink-950">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink-700/70 bg-ink-950/80 px-4 py-3 backdrop-blur md:px-7">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden btn-ghost px-2"
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
            >
              ☰
            </button>
            <h1 className="text-base font-semibold text-white md:text-lg">
              {title}
            </h1>
            {busy && (
              <span className="text-[11px] text-ink-500">syncing…</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              className="btn-outline px-2.5"
              title="Pull fresh data from sheet"
            >
              <IconRefresh
                className={refreshing ? 'animate-spin' : ''}
                width={16}
                height={16}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => setAddOpen(true)}
              className="btn-primary px-3"
            >
              <IconPlus width={16} height={16} />
              <span className="hidden sm:inline">Add Lead</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 md:px-7">{children}</main>
      </div>

      {addOpen && <QuickAddLead onClose={() => setAddOpen(false)} />}
    </div>
  );
}
