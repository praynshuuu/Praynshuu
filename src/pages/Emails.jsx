import React, { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { EMAIL_TEMPLATES } from '../config/constants.js';
import { IconCopy, IconCheck } from '../components/icons.jsx';
import { formatHuman } from '../utils/date.js';

function fill(text, lead) {
  const company = lead?.company || '{company}';
  const first =
    lead?.email && lead.email.includes('@')
      ? lead.email.split('@')[0].replace(/[._-].*$/, '')
      : 'there';
  const firstName = first.charAt(0).toUpperCase() + first.slice(1);
  return text.replaceAll('{company}', company).replaceAll('{firstName}', firstName);
}

export default function Emails() {
  const { leads, emails, logEmail, busy } = useData();
  const [selected, setSelected] = useState('');
  const [copied, setCopied] = useState('');
  const [msg, setMsg] = useState(null);

  const lead = leads.find((l) => l.company === selected) || null;
  const sentForLead = new Set(
    emails.filter((e) => e.company === selected).map((e) => e.template)
  );

  const copy = async (tpl) => {
    const text = `Subject: ${fill(tpl.subject, lead)}\n\n${fill(
      tpl.body,
      lead
    )}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tpl.id);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      setMsg({ type: 'err', text: 'Clipboard blocked by browser.' });
    }
  };

  const send = async (tpl) => {
    if (!selected) {
      setMsg({ type: 'err', text: 'Select a lead first.' });
      return;
    }
    try {
      await logEmail(selected, tpl.id);
      setMsg({
        type: 'ok',
        text: `Logged ${tpl.id} → ${selected}.`,
      });
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    }
  };

  return (
    <div className="space-y-5">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <label className="text-xs font-medium text-ink-400">
          Personalize &amp; track for:
        </label>
        <select
          className="input max-w-xs"
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setMsg(null);
          }}
        >
          <option value="">— select a lead —</option>
          {leads.map((l) => (
            <option key={l.company} value={l.company}>
              {l.company}
            </option>
          ))}
        </select>
        {msg && (
          <span
            className={`text-xs ${
              msg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {msg.text}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {EMAIL_TEMPLATES.map((tpl) => {
          const alreadySent = sentForLead.has(tpl.id);
          const log = emails.find(
            (e) => e.company === selected && e.template === tpl.id
          );
          return (
            <div key={tpl.id} className="card flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {tpl.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">
                    Subject: {fill(tpl.subject, lead)}
                  </p>
                </div>
                {alreadySent && (
                  <span className="chip shrink-0 bg-emerald-500/15 text-emerald-300">
                    Sent {log ? formatHuman(log.date) : ''}
                  </span>
                )}
              </div>

              <pre className="mt-3 flex-1 whitespace-pre-wrap rounded-lg bg-ink-900 p-3 text-xs leading-relaxed text-ink-300">
                {fill(tpl.body, lead)}
              </pre>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => copy(tpl)}
                  className="btn-outline flex-1"
                >
                  {copied === tpl.id ? (
                    <>
                      <IconCheck width={15} height={15} /> Copied
                    </>
                  ) : (
                    <>
                      <IconCopy width={15} height={15} /> Copy
                    </>
                  )}
                </button>
                <button
                  onClick={() => send(tpl)}
                  disabled={alreadySent || busy || !selected}
                  className="btn-primary flex-1"
                  title={
                    alreadySent
                      ? 'Already sent to this lead'
                      : 'Log this template as sent'
                  }
                >
                  {alreadySent ? 'Already Sent' : 'Mark Sent'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
