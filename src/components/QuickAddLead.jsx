import React, { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { TARGET_CITIES } from '../config/constants.js';

export default function QuickAddLead({ onClose }) {
  const { addLead } = useData();
  const [form, setForm] = useState({
    company: '',
    city: TARGET_CITIES[0],
    phone: '',
    email: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.company.trim()) {
      setErr('Company name is required.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      await addLead(form);
      onClose();
    } catch (e2) {
      setErr(e2.message || 'Failed to add lead.');
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white">Quick Add Lead</h2>
        <p className="mt-1 text-xs text-ink-400">
          Added to the <span className="text-white">New</span> column and written
          to the sheet instantly.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="label">Company Name *</label>
            <input
              className="input"
              value={form.company}
              onChange={set('company')}
              autoFocus
              placeholder="e.g. Lone Star Restoration"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">City</label>
              <select
                className="input"
                value={form.city}
                onChange={set('city')}
              >
                {TARGET_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={set('phone')}
                placeholder="(210) 555-0100"
              />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="owner@company.com"
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input min-h-[70px] resize-none"
              value={form.notes}
              onChange={set('notes')}
              placeholder="Independent owner, found via Google Maps…"
            />
          </div>

          {err && <p className="text-xs text-red-400">{err}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost"
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Adding…' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
