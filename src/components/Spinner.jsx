import React from 'react';

export default function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-400">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-ink-600 border-t-accent" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
