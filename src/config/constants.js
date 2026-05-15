export const SHEET_ID =
  import.meta.env.REACT_APP_SHEET_ID ||
  '1AULoTp9HmticfgyRaOc8agfS09CEiqxp1xHTvsP-C_w';

export const GOOGLE_CLIENT_ID = import.meta.env.REACT_APP_GOOGLE_CLIENT_ID || '';
export const GOOGLE_API_KEY = import.meta.env.REACT_APP_GOOGLE_API_KEY || '';

export const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
export const DISCOVERY_DOC =
  'https://sheets.googleapis.com/$discovery/rest?version=v4';

export const LEAD_VALUE = 500;
export const DAILY_CALL_TARGET = 80;

export const TABS = {
  LEADS: 'Leads',
  CALL_LOGS: 'Call Logs',
  EMAIL_LOGS: 'Email Logs',
  DAILY_STATS: 'Daily Stats',
};

export const HEADERS = {
  [TABS.LEADS]: [
    'Company Name',
    'City',
    'Phone',
    'Email',
    'Website',
    'Pipeline Status',
    'Start Date',
    'Touchpoints Done',
    'Last Contacted',
    'Notes',
  ],
  [TABS.CALL_LOGS]: ['Date', 'Company Name', 'Outcome', 'Notes'],
  [TABS.EMAIL_LOGS]: ['Date', 'Company Name', 'Template Used', 'Opened (Y/N)'],
  [TABS.DAILY_STATS]: [
    'Date',
    'Calls Made',
    'Emails Sent',
    'Replies Received',
  ],
};

export const PIPELINE_STAGES = [
  'New',
  'Emailed',
  'Called',
  'Replied',
  'Demo Booked',
  'Closed',
  'Dead',
];

export const STAGE_ACCENT = {
  New: '#8b8c97',
  Emailed: '#3b82f6',
  Called: '#a855f7',
  Replied: '#22c55e',
  'Demo Booked': '#eab308',
  Closed: '#10b981',
  Dead: '#ef4444',
};

export const TARGET_CITIES = ['San Antonio', 'Austin', 'Fort Worth'];

// 6-touchpoint outreach sequence. dayOffset is days after Start Date.
export const SEQUENCE = [
  { n: 1, dayOffset: 1, type: 'email', label: 'Email 4 — One Liner', template: 'Email 4' },
  { n: 2, dayOffset: 3, type: 'call', label: 'Call #1', template: null },
  { n: 3, dayOffset: 5, type: 'email', label: 'Email 1 — The Story', template: 'Email 1' },
  { n: 4, dayOffset: 7, type: 'call', label: 'Call #2', template: null },
  { n: 5, dayOffset: 10, type: 'email', label: 'Email 3 — Competitor Whisper', template: 'Email 3' },
  { n: 6, dayOffset: 14, type: 'email', label: 'Email 10 — Free Case Study Offer', template: 'Email 6' },
];

// Keywords that indicate a franchise / corporate operation -> SKIP for cold calling.
export const FRANCHISE_KEYWORDS = [
  'servpro',
  'servicemaster',
  'puroclean',
  'paul davis',
  'rainbow international',
  'restoration 1',
  '911 restoration',
  'roto-rooter',
  'roto rooter',
  'belfor',
  'stanley steemer',
  'rytech',
  'dryforce',
  'all dry',
  'ams of',
];

export const EMAIL_TEMPLATES = [
  {
    id: 'Email 1',
    name: 'Email 1 — The Story',
    subject: 'how {company} can stop missing 2am water jobs',
    body: `Hi {firstName},

Quick story. A restoration owner in Texas told me he was losing 6-figure jobs because nobody picked up the phone at 2am when a pipe burst. His competitor's AI receptionist did.

We build that AI receptionist + follow-up system for restoration companies. It books the job while you sleep.

Worth a 10-minute look at how it'd run for {company}?

— Sent from Restoration Outreach CRM`,
  },
  {
    id: 'Email 2',
    name: 'Email 2 — The Honest Question',
    subject: 'honest question for {company}',
    body: `Hi {firstName},

Honest question: when a homeowner calls {company} after hours with flooding, what happens? Voicemail, answering service, or a real booking?

If it's not "booked job," that's revenue walking to the next Google result.

We automate after-hours intake + instant follow-up for restoration firms. Open to seeing the numbers?

— Sent from Restoration Outreach CRM`,
  },
  {
    id: 'Email 3',
    name: 'Email 3 — The Competitor Whisper',
    subject: 'your competitor is doing this',
    body: `Hi {firstName},

Not naming names, but a restoration company near you just turned on AI call answering + automated follow-up. They're catching the emergency jobs everyone else sends to voicemail.

I'd rather {company} be the one doing this than reacting to it. 10 minutes this week?

— Sent from Restoration Outreach CRM`,
  },
  {
    id: 'Email 4',
    name: 'Email 4 — The One Liner',
    subject: 'quick one, {firstName}',
    body: `Hi {firstName} — we build AI systems that answer + book restoration emergency calls 24/7 so {company} never loses a 2am job. Worth 10 minutes?

— Sent from Restoration Outreach CRM`,
  },
  {
    id: 'Email 5',
    name: 'Email 5 — The Math',
    subject: 'the math on missed restoration calls',
    body: `Hi {firstName},

Rough math: miss 3 emergency water jobs a month at ~$4k each = $144k/yr gone. An AI intake system that catches even half of those pays for itself many times over.

I'll run the exact numbers for {company} on a 10-minute call. Interested?

— Sent from Restoration Outreach CRM`,
  },
  {
    id: 'Email 6',
    name: 'Email 6 — The Pipe Burst',
    subject: 'free case study: pipe-burst job recovery',
    body: `Hi {firstName},

I put together a short case study showing how a restoration company recovered missed pipe-burst jobs with automated intake + follow-up. No pitch, just the breakdown.

Want me to send it over for {company}?

— Sent from Restoration Outreach CRM`,
  },
];
