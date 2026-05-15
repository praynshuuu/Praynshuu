import React from 'react';
import { useData } from '../context/DataContext.jsx';
import Spinner from './Spinner.jsx';

export default function ConnectGoogle() {
  const { connect, loading, error } = useData();

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-6">
      <div className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent text-xl font-bold">
          R
        </div>
        <h1 className="text-xl font-semibold text-white">
          Restoration Outreach CRM
        </h1>
        <p className="mt-2 text-sm text-ink-400">
          Cold outreach pipeline for US water damage &amp; restoration
          companies. Backed live by Google Sheets.
        </p>

        {loading ? (
          <Spinner label="Connecting to Google Sheets…" />
        ) : (
          <button
            onClick={connect}
            className="btn-primary mt-6 w-full py-2.5"
          >
            Connect Google Account
          </button>
        )}

        {error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-left text-xs text-red-300">
            {error}
          </p>
        )}

        <p className="mt-6 text-[11px] leading-relaxed text-ink-500">
          You'll be asked to grant access to Google Sheets. Required tabs and
          seed data are created automatically on first connect.
        </p>
      </div>
    </div>
  );
}
