// All dates are handled as local YYYY-MM-DD strings to keep sheet values stable.

export function todayStr() {
  return toISODate(new Date());
}

export function toISODate(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(str) {
  if (!str) return null;
  const d = new Date(`${String(str).trim()}T00:00:00`);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date(str);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  return d;
}

export function addDays(dateStr, days) {
  const d = parseDate(dateStr) || new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

// Whole-day difference: b - a (positive => b is later).
export function daysBetween(aStr, bStr) {
  const a = parseDate(aStr);
  const b = parseDate(bStr);
  if (!a || !b) return null;
  const ms = b.setHours(0, 0, 0, 0) - a.setHours(0, 0, 0, 0);
  return Math.round(ms / 86400000);
}

export function daysSince(dateStr) {
  if (!dateStr) return null;
  return daysBetween(dateStr, todayStr());
}

export function formatHuman(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
