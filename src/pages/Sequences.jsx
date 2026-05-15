import React from 'react';
import { useData } from '../context/DataContext.jsx';
import { SEQUENCE } from '../config/constants.js';
import {
  parseTouchpoints,
  dueDateFor,
  nextTouchpoint,
} from '../utils/sequence.js';
import { formatHuman, daysBetween, todayStr } from '../utils/date.js';

function Dot({ step, state, onClick }) {
  const cls = {
    done: 'bg-emerald-500 border-emerald-500 text-white',
    overdue: 'bg-red-500/15 border-red-500 text-red-300',
    due: 'bg-yellow-500/15 border-yellow-500 text-yellow-300',
    upcoming: 'bg-ink-800 border-ink-600 text-ink-400',
  }[state];
  return (
    <button
      onClick={onClick}
      disabled={state === 'done'}
      title={step.label}
      className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${cls} ${
        state === 'done'
          ? 'cursor-default'
          : 'hover:border-accent hover:text-white'
      }`}
    >
      {state === 'done' ? '✓' : step.n}
    </button>
  );
}

export default function Sequences() {
  const { leads, markTouchpoint } = useData();
  const active = leads.filter(
    (l) => l.status !== 'Dead' && l.status !== 'Closed'
  );

  return (
    <div className="space-y-3">
      {active.length === 0 && (
        <p className="card p-10 text-center text-sm text-ink-500">
          No active leads in a sequence.
        </p>
      )}

      {active.map((lead) => {
        const done = parseTouchpoints(lead.touchpointsDone);
        const nt = nextTouchpoint(lead);
        return (
          <div key={lead.company} className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-white">
                  {lead.company}
                </p>
                <p className="text-[11px] text-ink-500">
                  {lead.city || '—'} · started {formatHuman(lead.startDate)}
                </p>
              </div>
              {nt.complete ? (
                <span className="chip bg-emerald-500/15 text-emerald-300">
                  Sequence complete
                </span>
              ) : nt.overdue ? (
                <span className="chip bg-red-500/15 text-red-300">
                  Overdue: {nt.step.label}
                </span>
              ) : (
                <span className="chip bg-ink-800 text-ink-300">
                  Next: {nt.step.label} · {formatHuman(nt.due)}
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              {SEQUENCE.map((step, i) => {
                const isDone = done.includes(step.n);
                const due = dueDateFor(lead.startDate, step.n);
                const diff = daysBetween(todayStr(), due);
                let state = 'upcoming';
                if (isDone) state = 'done';
                else if (diff !== null && diff < 0) state = 'overdue';
                else if (diff === 0) state = 'due';
                return (
                  <React.Fragment key={step.n}>
                    <div className="flex flex-col items-center">
                      <Dot
                        step={step}
                        state={state}
                        onClick={() =>
                          markTouchpoint(lead.company, step.n)
                        }
                      />
                      <span className="mt-1 w-20 text-center text-[10px] leading-tight text-ink-500">
                        {step.label.split(' — ')[0]}
                        <br />
                        {formatHuman(due)}
                      </span>
                    </div>
                    {i < SEQUENCE.length - 1 && (
                      <div className="mt-[-22px] h-px w-6 shrink-0 bg-ink-700" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
