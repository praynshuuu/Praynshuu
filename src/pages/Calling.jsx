import React, { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { TARGET_CITIES, DAILY_CALL_TARGET } from '../config/constants.js';
import { isFranchise } from '../utils/sequence.js';
import { todayStr, daysSince } from '../utils/date.js';

export default function Calling() {
  const { leads, calls, logCall, busy } = useData();
  const today = todayStr();
  const calledToday = new Set(
    calls.filter((c) => c.date === today).map((c) => c.company)
  );
  const callsMadeToday = calls.filter((c) => c.date === today).length;
  const remainingToTarget = Math.max(0, DAILY_CALL_TARGET - callsMadeToday);

  const targets = leads.filter((l) => !isFranchise(l));
  const doneCount = targets.filter((l) => calledToday.has(l.company)).length;
  const pct = targets.length
    ? Math.round((doneCount / targets.length) * 100)
    : 0;

  const cityGroups = [...TARGET_CITIES, 'Other'].map((city) => ({
    city,
    items: leads.filter((l) =>
      city === 'Other'
        ? !TARGET_CITIES.includes(l.city)
        : l.city === city
    ),
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-ink-400">Calls Made Today</p>
          <p className="mt-1 text-2xl font-semibold text-white">
            {callsMadeToday}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-400">Left to Hit Target</p>
          <p className="mt-1 text-2xl font-semibold text-white">
            {remainingToTarget}
            <span className="ml-1 text-sm text-ink-500">
              / {DAILY_CALL_TARGET}
            </span>
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-ink-400">List Progress</p>
          <p className="mt-1 text-2xl font-semibold text-white">
            {doneCount}
            <span className="ml-1 text-sm text-ink-500">
              / {targets.length}
            </span>
          </p>
        </div>
      </div>

      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-ink-400">
          <span>Target list called</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-ink-800">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {cityGroups.map(({ city, items }) =>
        items.length === 0 ? null : (
          <div key={city} className="card">
            <div className="border-b border-ink-700/70 px-5 py-3">
              <h2 className="text-sm font-semibold text-white">
                {city}{' '}
                <span className="text-ink-500">({items.length})</span>
              </h2>
            </div>
            <ul className="divide-y divide-ink-700/60">
              {items.map((lead) => {
                const skip = isFranchise(lead);
                const called = calledToday.has(lead.company);
                return (
                  <li
                    key={lead.company}
                    className="flex flex-wrap items-center gap-3 px-5 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={called}
                      disabled={skip || called || busy}
                      onChange={() =>
                        logCall(lead.company, 'Called', '')
                      }
                      className="h-4 w-4 accent-indigo-500 disabled:opacity-40"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {lead.company}
                      </p>
                      <p className="text-[11px] text-ink-500">
                        {lead.phone || 'no phone'} ·{' '}
                        {lead.lastContacted
                          ? `last ${daysSince(lead.lastContacted)}d ago`
                          : 'never contacted'}
                      </p>
                    </div>
                    {skip ? (
                      <span className="chip bg-red-500/15 text-red-300">
                        SKIP · franchise
                      </span>
                    ) : called ? (
                      <span className="chip bg-emerald-500/15 text-emerald-300">
                        Called today
                      </span>
                    ) : (
                      <span className="chip bg-ink-800 text-ink-400">
                        Target
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )
      )}
    </div>
  );
}
