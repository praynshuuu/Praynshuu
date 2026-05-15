import {
  SHEET_ID,
  GOOGLE_CLIENT_ID,
  GOOGLE_API_KEY,
  SCOPES,
  DISCOVERY_DOC,
  TABS,
  HEADERS,
} from '../config/constants.js';

const TOKEN_KEY = 'roc_google_token';

let gapiReady = false;
let gisReady = false;
let tokenClient = null;
let initPromise = null;

function waitFor(check, label, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const tick = () => {
      if (check()) return resolve();
      if (Date.now() - start > timeout)
        return reject(new Error(`Timed out loading ${label}`));
      setTimeout(tick, 100);
    };
    tick();
  });
}

function loadGapiClient() {
  return new Promise((resolve, reject) => {
    window.gapi.load('client', {
      callback: async () => {
        try {
          await window.gapi.client.init({
            apiKey: GOOGLE_API_KEY,
            discoveryDocs: [DISCOVERY_DOC],
          });
          resolve();
        } catch (e) {
          reject(e);
        }
      },
      onerror: () => reject(new Error('Failed to load gapi client')),
    });
  });
}

// One-time SDK + client initialization. Safe to call repeatedly.
export function initGoogle() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (!GOOGLE_CLIENT_ID || !GOOGLE_API_KEY) {
      throw new Error(
        'Missing Google credentials. Set REACT_APP_GOOGLE_CLIENT_ID and REACT_APP_GOOGLE_API_KEY in your .env file.'
      );
    }
    await waitFor(() => window.gapi, 'Google API script');
    await waitFor(
      () => window.google && window.google.accounts && window.google.accounts.oauth2,
      'Google Identity script'
    );

    await loadGapiClient();
    gapiReady = true;

    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: SCOPES,
      callback: () => {}, // overridden per request
    });
    gisReady = true;

    // Restore a still-valid token from a previous session.
    const saved = readSavedToken();
    if (saved) window.gapi.client.setToken({ access_token: saved.access_token });
  })();
  return initPromise;
}

function readSavedToken() {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const t = JSON.parse(raw);
    if (!t.access_token || !t.expires_at || Date.now() > t.expires_at - 60000)
      return null;
    return t;
  } catch {
    return null;
  }
}

export function hasValidToken() {
  return !!readSavedToken();
}

export function signOut() {
  const t = readSavedToken();
  if (t && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(t.access_token, () => {});
  }
  localStorage.removeItem(TOKEN_KEY);
  if (window.gapi?.client) window.gapi.client.setToken(null);
}

// Interactive OAuth consent. Resolves once a token is granted.
export function requestAccessToken() {
  return new Promise((resolve, reject) => {
    if (!tokenClient) return reject(new Error('Google client not initialized'));
    tokenClient.callback = (resp) => {
      if (resp.error) return reject(new Error(resp.error));
      const token = {
        access_token: resp.access_token,
        expires_at: Date.now() + (Number(resp.expires_in) || 3600) * 1000,
      };
      localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
      window.gapi.client.setToken({ access_token: resp.access_token });
      resolve(token);
    };
    const prompt = readSavedToken() ? '' : 'consent';
    tokenClient.requestAccessToken({ prompt });
  });
}

async function ensureAuth() {
  if (!gapiReady || !gisReady) await initGoogle();
  if (!hasValidToken()) await requestAccessToken();
}

// ---- Spreadsheet helpers -------------------------------------------------

async function getSpreadsheetMeta() {
  const res = await window.gapi.client.sheets.spreadsheets.get({
    spreadsheetId: SHEET_ID,
  });
  return res.result;
}

async function ensureTabs() {
  const meta = await getSpreadsheetMeta();
  const existing = new Set(
    (meta.sheets || []).map((s) => s.properties.title)
  );
  const missing = Object.values(TABS).filter((t) => !existing.has(t));

  if (missing.length) {
    await window.gapi.client.sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      resource: {
        requests: missing.map((title) => ({ addSheet: { properties: { title } } })),
      },
    });
  }

  // Make sure every tab has its header row.
  for (const tab of Object.values(TABS)) {
    const header = HEADERS[tab];
    const cur = await readRange(`${tab}!A1:Z1`);
    const hasHeader = cur.length && cur[0].join('') === header.join('');
    if (!hasHeader) {
      await window.gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${tab}!A1`,
        valueInputOption: 'RAW',
        resource: { values: [header] },
      });
    }
  }
}

export async function readRange(range) {
  const res = await window.gapi.client.sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range,
  });
  return res.result.values || [];
}

export async function appendRow(tab, rowValues) {
  await ensureAuth();
  await window.gapi.client.sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A1`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    resource: { values: [rowValues] },
  });
}

// Update the entire row whose column A (Company Name / Date key) matches `key`.
export async function updateRowByKey(tab, key, rowValues, keyColIndex = 0) {
  await ensureAuth();
  const all = await readRange(`${tab}!A2:Z`);
  const idx = all.findIndex(
    (r) => (r[keyColIndex] || '').trim() === String(key).trim()
  );
  if (idx === -1) {
    await appendRow(tab, rowValues);
    return;
  }
  const sheetRow = idx + 2; // +1 header, +1 1-based
  await window.gapi.client.sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A${sheetRow}`,
    valueInputOption: 'USER_ENTERED',
    resource: { values: [rowValues] },
  });
}

// Bootstrap: auth, ensure tabs/headers, return all data.
export async function bootstrap() {
  await ensureAuth();
  await ensureTabs();
  return fetchAll();
}

export async function fetchAll() {
  const [leads, calls, emails, stats] = await Promise.all([
    readRange(`${TABS.LEADS}!A2:J`),
    readRange(`${TABS.CALL_LOGS}!A2:D`),
    readRange(`${TABS.EMAIL_LOGS}!A2:D`),
    readRange(`${TABS.DAILY_STATS}!A2:D`),
  ]);
  return { leads, calls, emails, stats };
}
