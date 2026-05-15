import React, { useMemo } from 'react';
import { useData } from '../context/DataContext.jsx';
import { LEAD_VALUE } from '../config/constants.js';
import { todayStr, daysSince, formatHuman } from '../utils/date.js';
import {
  nextTouchpoint,
  urgency,
  URGENCY_RANK,
} from '../utils/sequence.js';
import { IconAlert } from '../components/icons.jsx';

function Stat({ label, value, sub }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium text-ink-400">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold text-white">{value}</p>
      {sub && <p className="mt-1 text-[11px] text-ink-500">{sub}</p>}
    </div>
  );
}

export default function Home() {
  const { leads, calls, emails, stats } = useData();
  const today = todayStr();

  const callsToday = calls.filter((c) => c.date === today).length;
  const emailsToday = emails.filter((e) => e.date === today).length;
  const repliesToday =
    stats.find((s) => s.date === today)?.replies ??
    leads.filter((l) => l.status === 'Replied').length;

  const activeLeads = leads.filter(
    (l) => l.status !== 'Dead' && l.status !== 'Closed'
  );
  const pipelineValue = activeLeads.length * LEAD_VALUE;

  const alerts = useMemo(() => {
    return leads
      .filter((l) => l.status !== 'Dead' && l.status !== 'Closed')
      .map((l) => ({ lead: l, nt: nextTouchpoint(l), u: urgency(l) }))
      .filter((x) => !x.nt.complete && (x.nt.overdue || x.nt.dueToday))
      .sort((a, b) => {
        const r = URGENCY_RANK[a.u] - URGENCY_RANK[b.u];
        if (r !== 0) return r;
        return (a.nt.daysUntil ?? 0) - (b.nt.daysUntil ?? 0);
      });
  }, [leads]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Calls Made Today" value={callsToday} />
        <Stat label="Emails Sent Today" value={emailsToday} />
        <Stat label="Replies Received" value={repliesToday} />
        <Stat
          label="Pipeline Value"
          value={`$${pipelineValue.toLocaleString()}`}
          sub={`${activeLeads.length} active × $${LEAD_VALUE}`}
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-ink-700/70 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">
            Follow-up Alerts
          </h2>
          <span className="chip bg-ink-800 text-ink-300">
            {alerts.length} need action today
          </span>
        </div>

        {alerts.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-ink-500">
            Nothing overdue or due today. You're on track.
          </p>
        ) : (
          <ul className="divide-y divide-ink-700/60">
            {alerts.map(({ lead, nt, u }) => {
              const overdue = u === 'red';
              return (
                <li
                  key={lead.company}
                  className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${
                    overdue ? 'bg-red-500/5' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-medium ${
                        overdue ? 'text-red-300' : 'text-white'
                      }`}
                    >
                      {lead.company}
                      {overdue && (
                        <IconAlert
                          width={14}
                          height={14}
                          className="ml-2 inline -translate-y-px text-red-400"
                        />
                      )}
                    </p>
                    <p className="text-xs text-ink-500">
                      {lead.city || '—'} · {lead.status} · last contact{' '}
                      {lead.lastContacted
                        ? `${daysSince(lead.lastContacted)}d ago`
                        : 'never'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-medium ${
                        overdue ? 'text-red-300' : 'text-yellow-300'
                      }`}
                    >
                      {nt.step?.label}
                    </p>
                    <p className="text-[11px] text-ink-500">
                      {overdue
                        ? `overdue · was due ${formatHuman(nt.due)}`
                        : `due today (${formatHuman(nt.due)})`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
