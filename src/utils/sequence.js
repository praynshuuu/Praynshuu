import { SEQUENCE, FRANCHISE_KEYWORDS } from '../config/constants.js';
import { addDays, daysBetween, todayStr } from './date.js';

export function parseTouchpoints(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[,\s]+/)
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= SEQUENCE.length);
}

export function serializeTouchpoints(arr) {
  return [...new Set(arr)].sort((a, b) => a - b).join(',');
}

export function dueDateFor(startDate, touchpointN) {
  const step = SEQUENCE.find((s) => s.n === touchpointN);
  if (!step || !startDate) return null;
  return addDays(startDate, step.dayOffset);
}

// Returns the next sequence step that is not yet done, with its due date + state.
export function nextTouchpoint(lead) {
  const done = parseTouchpoints(lead.touchpointsDone);
  const next = SEQUENCE.find((s) => !done.includes(s.n));
  if (!next) return { step: null, complete: true };
  const due = dueDateFor(lead.startDate, next.n);
  const diff = daysBetween(todayStr(), due); // negative => overdue
  return {
    step: next,
    due,
    complete: false,
    overdue: diff !== null && diff < 0,
    dueToday: diff === 0,
    daysUntil: diff,
  };
}

// Urgency for pipeline / dashboard coloring.
// red = overdue action, yellow = due today, green = on track.
export function urgency(lead) {
  if (lead.status === 'Closed' || lead.status === 'Dead') return 'done';
  const nt = nextTouchpoint(lead);
  if (nt.complete) return 'green';
  if (nt.overdue) return 'red';
  if (nt.dueToday) return 'yellow';
  return 'green';
}

export const URGENCY_RANK = { red: 0, yellow: 1, green: 2, done: 3 };

export function isFranchise(lead) {
  const hay = `${lead.company || ''} ${lead.notes || ''}`.toLowerCase();
  return FRANCHISE_KEYWORDS.some((k) => hay.includes(k));
}
