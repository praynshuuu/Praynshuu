import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  bootstrap,
  fetchAll,
  appendRow,
  updateRowByKey,
  requestAccessToken,
  signOut as apiSignOut,
  hasValidToken,
} from '../services/googleApi.js';
import { TABS } from '../config/constants.js';
import { todayStr } from '../utils/date.js';
import {
  parseTouchpoints,
  serializeTouchpoints,
} from '../utils/sequence.js';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

function rowToLead(r) {
  return {
    company: r[0] || '',
    city: r[1] || '',
    phone: r[2] || '',
    email: r[3] || '',
    website: r[4] || '',
    status: r[5] || 'New',
    startDate: r[6] || '',
    touchpointsDone: r[7] || '',
    lastContacted: r[8] || '',
    notes: r[9] || '',
  };
}

function leadToRow(l) {
  return [
    l.company,
    l.city,
    l.phone,
    l.email,
    l.website,
    l.status,
    l.startDate,
    l.touchpointsDone,
    l.lastContacted,
    l.notes,
  ];
}

const SEED_LEADS = [
  {
    company: 'BIONIC Water Damage Restoration',
    city: 'San Antonio',
    phone: '',
    email: 'shane@bionic24365.com',
    website: '',
    status: 'Emailed',
    startDate: '2026-05-12',
    touchpointsDone: '1',
    lastContacted: '',
    notes: 'Independent owner — target.',
  },
  {
    company: 'MVP Restorations',
    city: 'Fort Worth',
    phone: '',
    email: 'MVPrestorationdfw@gmail.com',
    website: '',
    status: 'Emailed',
    startDate: '2026-05-13',
    touchpointsDone: '1',
    lastContacted: '',
    notes: 'Independent owner — target.',
  },
  {
    company: 'Water and Fire Restoration Team',
    city: 'San Antonio',
    phone: '',
    email: '',
    website: '',
    status: 'Called',
    startDate: '2026-05-10',
    touchpointsDone: '1,2',
    lastContacted: '',
    notes: 'No email on file. Independent owner — target.',
  },
];

export function DataProvider({ children }) {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [leads, setLeads] = useState([]);
  const [calls, setCalls] = useState([]);
  const [emails, setEmails] = useState([]);
  const [stats, setStats] = useState([]);
  const [busy, setBusy] = useState(false);
  const seeded = useRef(false);

  const ingest = useCallback((d) => {
    setLeads((d.leads || []).filter((r) => r[0]).map(rowToLead));
    setCalls(
      (d.calls || [])
        .filter((r) => r[0])
        .map((r) => ({ date: r[0], company: r[1], outcome: r[2], notes: r[3] }))
    );
    setEmails(
      (d.emails || [])
        .filter((r) => r[0])
        .map((r) => ({
          date: r[0],
          company: r[1],
          template: r[2],
          opened: r[3],
        }))
    );
    setStats(
      (d.stats || [])
        .filter((r) => r[0])
        .map((r) => ({
          date: r[0],
          calls: Number(r[1]) || 0,
          emails: Number(r[2]) || 0,
          replies: Number(r[3]) || 0,
        }))
    );
  }, []);

  const connect = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bootstrap();
      if (
        (!data.leads || data.leads.filter((r) => r[0]).length === 0) &&
        !seeded.current
      ) {
        seeded.current = true;
        for (const s of SEED_LEADS) await appendRow(TABS.LEADS, leadToRow(s));
        const fresh = await fetchAll();
        ingest(fresh);
      } else {
        ingest(data);
      }
      setConnected(true);
    } catch (e) {
      setError(e.message || 'Failed to connect to Google Sheets.');
    } finally {
      setLoading(false);
    }
  }, [ingest]);

  const refresh = useCallback(async () => {
    if (!connected) return;
    try {
      ingest(await fetchAll());
    } catch (e) {
      setError(e.message || 'Failed to refresh data.');
    }
  }, [connected, ingest]);

  const disconnect = useCallback(() => {
    apiSignOut();
    setConnected(false);
    setLeads([]);
    setCalls([]);
    setEmails([]);
    setStats([]);
  }, []);

  // ---- Daily Stats -------------------------------------------------------
  const bumpStat = useCallback(
    async (field, by = 1) => {
      const today = todayStr();
      const existing = stats.find((s) => s.date === today) || {
        date: today,
        calls: 0,
        emails: 0,
        replies: 0,
      };
      const updated = { ...existing, [field]: (existing[field] || 0) + by };
      const next = stats.some((s) => s.date === today)
        ? stats.map((s) => (s.date === today ? updated : s))
        : [...stats, updated];
      setStats(next);
      await updateRowByKey(TABS.DAILY_STATS, today, [
        updated.date,
        updated.calls,
        updated.emails,
        updated.replies,
      ]);
    },
    [stats]
  );

  // ---- Lead mutations ----------------------------------------------------
  const persistLead = useCallback(async (lead) => {
    await updateRowByKey(TABS.LEADS, lead.company, leadToRow(lead));
  }, []);

  const addLead = useCallback(
    async (fields) => {
      setBusy(true);
      try {
        const lead = {
          company: fields.company.trim(),
          city: fields.city || '',
          phone: fields.phone || '',
          email: fields.email || '',
          website: fields.website || '',
          status: 'New',
          startDate: todayStr(),
          touchpointsDone: '',
          lastContacted: '',
          notes: fields.notes || '',
        };
        setLeads((prev) => [...prev, lead]);
        await appendRow(TABS.LEADS, leadToRow(lead));
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const updateLead = useCallback(
    async (company, patch) => {
      let updated = null;
      setLeads((prev) =>
        prev.map((l) => {
          if (l.company !== company) return l;
          updated = { ...l, ...patch };
          return updated;
        })
      );
      if (updated) await persistLead(updated);
    },
    [persistLead]
  );

  const moveStage = useCallback(
    async (company, stage) => {
      const lead = leads.find((l) => l.company === company);
      if (!lead || lead.status === stage) return;
      await updateLead(company, { status: stage });
      if (stage === 'Replied') await bumpStat('replies', 1);
    },
    [leads, updateLead, bumpStat]
  );

  const markTouchpoint = useCallback(
    async (company, n) => {
      const lead = leads.find((l) => l.company === company);
      if (!lead) return;
      const done = parseTouchpoints(lead.touchpointsDone);
      if (done.includes(n)) return;
      const tps = serializeTouchpoints([...done, n]);
      await updateLead(company, {
        touchpointsDone: tps,
        lastContacted: todayStr(),
      });
    },
    [leads, updateLead]
  );

  const logCall = useCallback(
    async (company, outcome, notes = '') => {
      setBusy(true);
      try {
        const entry = { date: todayStr(), company, outcome, notes };
        setCalls((prev) => [...prev, entry]);
        await appendRow(TABS.CALL_LOGS, [
          entry.date,
          company,
          outcome,
          notes,
        ]);
        await updateLead(company, { lastContacted: todayStr() });
        await bumpStat('calls', 1);
      } finally {
        setBusy(false);
      }
    },
    [updateLead, bumpStat]
  );

  const logEmail = useCallback(
    async (company, templateId, opened = 'N') => {
      const already = emails.some(
        (e) => e.company === company && e.template === templateId
      );
      if (already) {
        throw new Error(
          `${templateId} was already sent to ${company}. Pick a different template.`
        );
      }
      setBusy(true);
      try {
        const entry = {
          date: todayStr(),
          company,
          template: templateId,
          opened,
        };
        setEmails((prev) => [...prev, entry]);
        await appendRow(TABS.EMAIL_LOGS, [
          entry.date,
          company,
          templateId,
          opened,
        ]);
        await updateLead(company, { lastContacted: todayStr() });
        await bumpStat('emails', 1);
      } finally {
        setBusy(false);
      }
    },
    [emails, updateLead, bumpStat]
  );

  const value = {
    connected,
    loading,
    error,
    busy,
    leads,
    calls,
    emails,
    stats,
    hasToken: hasValidToken(),
    connect,
    refresh,
    disconnect,
    requestAccessToken,
    addLead,
    updateLead,
    moveStage,
    markTouchpoint,
    logCall,
    logEmail,
    setError,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
