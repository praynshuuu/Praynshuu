import React, { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { PIPELINE_STAGES, STAGE_ACCENT } from '../config/constants.js';
import { daysSince } from '../utils/date.js';
import { urgency, nextTouchpoint } from '../utils/sequence.js';

const URGENCY_BAR = {
  red: 'bg-red-500',
  yellow: 'bg-yellow-500',
  green: 'bg-emerald-500',
  done: 'bg-ink-600',
};

function Card({ lead, onDragStart }) {
  const u = urgency(lead);
  const nt = nextTouchpoint(lead);
  const since = lead.lastContacted ? daysSince(lead.lastContacted) : null;
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, lead.company)}
      className="card cursor-grab active:cursor-grabbing p-3 hover:border-ink-500"
    >
      <div className="flex items-start gap-2">
        <span
          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${URGENCY_BAR[u]}`}
          title={u}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">
            {lead.company}
          </p>
          <p className="text-[11px] text-ink-500">{lead.city || '—'}</p>
          {lead.phone && (
            <p className="mt-1 text-[11px] text-ink-400">{lead.phone}</p>
          )}
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-ink-500">
              {nt.complete
                ? 'Sequence done'
                : nt.step?.label.split(' — ')[0]}
            </span>
            <span
              className={`text-[11px] ${
                since !== null && since > 5 ? 'text-red-400' : 'text-ink-500'
              }`}
            >
              {since === null ? 'no contact' : `${since}d ago`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Pipeline() {
  const { leads, moveStage } = useData();
  const [dragOver, setDragOver] = useState(null);

  const onDragStart = (e, company) => {
    e.dataTransfer.setData('text/plain', company);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = (e, stage) => {
    e.preventDefault();
    const company = e.dataTransfer.getData('text/plain');
    setDragOver(null);
    if (company) moveStage(company, stage);
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {PIPELINE_STAGES.map((stage) => {
        const items = leads.filter((l) => (l.status || 'New') === stage);
        return (
          <div
            key={stage}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(stage);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => onDrop(e, stage)}
            className={`flex w-72 shrink-0 flex-col rounded-xl border bg-ink-900/60 ${
              dragOver === stage
                ? 'border-accent'
                : 'border-ink-700/70'
            }`}
          >
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: STAGE_ACCENT[stage] }}
                />
                <span className="text-sm font-medium text-white">
                  {stage}
                </span>
              </div>
              <span className="chip bg-ink-800 text-ink-400">
                {items.length}
              </span>
            </div>
            <div className="flex-1 space-y-2 px-2 pb-3">
              {items.length === 0 ? (
                <p className="px-2 py-6 text-center text-[11px] text-ink-600">
                  Drop here
                </p>
              ) : (
                items.map((l) => (
                  <Card
                    key={l.company}
                    lead={l}
                    onDragStart={onDragStart}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
