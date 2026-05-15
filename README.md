# Restoration Outreach CRM

A production-quality cold outreach CRM for an AI automation agency targeting US
water damage & restoration companies. **Google Sheets is the single source of
truth** — there is no local database. Every action writes back to the sheet
instantly, and fresh data is pulled on every load.

## Features

- **Daily Dashboard** — calls/emails/replies today, live pipeline value
  (active leads × $500), follow-up alerts sorted by urgency, overdue in red.
- **Pipeline Board** — Kanban (New → Emailed → Called → Replied → Demo Booked
  → Closed → Dead) with drag-and-drop that writes the new stage to the sheet
  instantly. Cards colour-coded by urgency.
- **Sequence Tracker** — 6-touchpoint cadence auto-scheduled from Start Date.
  Click any dot to mark it done; overdue badges appear automatically.
- **Cold Calling** — companies grouped by city (San Antonio, Austin, Fort
  Worth), franchises auto-flagged **SKIP**, progress bar, and a counter for
  how many calls remain to hit the daily target of 80.
- **Email Rotation** — all 6 templates viewable & personalized per lead,
  one-click copy, send-tracking, and a hard block on sending the same
  template to the same lead twice.
- **Quick Add Lead** — instantly drops a lead into the New column and the
  sheet.

Tech: React + Vite, Tailwind CSS, React Router, Google Sheets API v4, Google
OAuth 2.0 (Google Identity Services). Dark mode, mobile responsive.

> Vite is used as the build tool (reliable on modern Node). It is configured
> with `envPrefix: REACT_APP_` so the `.env` variable names in the spec work
> unchanged, and `npm start` runs the dev server exactly as expected.

---

## Google Cloud Setup (one-time)

### 1. Create a Google Cloud project
1. Go to <https://console.cloud.google.com/>.
2. Click the project dropdown (top bar) → **New Project**.
3. Name it e.g. `restoration-crm` → **Create** → select the project.

### 2. Enable the Google Sheets API
1. Go to **APIs & Services → Library**.
2. Search **Google Sheets API** → open it → **Enable**.

### 3. Configure the OAuth consent screen
1. **APIs & Services → OAuth consent screen**.
2. User type **External** → **Create**.
3. Fill App name, your support email, developer email → **Save and Continue**.
4. **Scopes** — add `.../auth/spreadsheets` → Save and Continue.
5. **Test users** — add the Google account(s) you'll log in with → Save.
   (Staying in "Testing" mode is fine for internal use.)

### 4. Create the OAuth Client ID (for `REACT_APP_GOOGLE_CLIENT_ID`)
1. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
2. Application type **Web application**.
3. **Authorized JavaScript origins** — add:
   - `http://localhost:3000`
   - (later, your deployed origin, e.g. `https://crm.youragency.com`)
4. **Create** → copy the **Client ID**
   (`xxxxx.apps.googleusercontent.com`).

### 5. Create the API Key (for `REACT_APP_GOOGLE_API_KEY`)
1. **Credentials → Create Credentials → API key** → copy it.
2. **Edit** the key → **API restrictions** → restrict to **Google Sheets
   API**. (Optionally restrict Application by HTTP referrer to your origins.)

### 6. Give the login account access to the sheet
Open the spreadsheet
(`1AULoTp9HmticfgyRaOc8agfS09CEiqxp1xHTvsP-C_w`) and make sure the Google
account you sign in with has **Editor** access.

### 7. Add credentials to `.env`
```bash
cp .env.example .env
```
Edit `.env`:
```
REACT_APP_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
REACT_APP_GOOGLE_API_KEY=your-api-key
REACT_APP_SHEET_ID=1AULoTp9HmticfgyRaOc8agfS09CEiqxp1xHTvsP-C_w
```

### 8. Run locally
```bash
npm install
npm start
```
Open <http://localhost:3000>, click **Connect Google Account**, grant the
Sheets permission. On first connect the app:
- creates the four tabs (**Leads**, **Call Logs**, **Email Logs**,
  **Daily Stats**) with headers if missing, and
- seeds the 3 starter leads if the Leads tab is empty.

---

## Tabs / Schema

| Tab | Columns |
|---|---|
| **Leads** | Company Name, City, Phone, Email, Website, Pipeline Status, Start Date, Touchpoints Done, Last Contacted, Notes |
| **Call Logs** | Date, Company Name, Outcome, Notes |
| **Email Logs** | Date, Company Name, Template Used, Opened (Y/N) |
| **Daily Stats** | Date, Calls Made, Emails Sent, Replies Received |

`Touchpoints Done` is a comma-separated list of completed step numbers
(e.g. `1,2`). `Start Date` / `Last Contacted` are `YYYY-MM-DD`.

## Troubleshooting

- **"Missing Google credentials"** — `.env` not filled in, or the dev server
  wasn't restarted after editing `.env`.
- **`idpiframe` / origin error** — `http://localhost:3000` not added to
  Authorized JavaScript origins (step 4).
- **403 on the sheet** — the signed-in account lacks Editor access (step 6),
  or the API key isn't restricted to / allowed for the Sheets API.
- **Token expired** — just click Connect again; tokens auto-refresh on
  expiry.
