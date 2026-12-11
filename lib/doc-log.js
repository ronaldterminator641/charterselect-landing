'use strict';
// Single chokepoint for writing document-view rows to the "Doc Views" tab.
// Used by api/doc-view.js (insights beacon) and api/resource.js (PDF click-through).

const { google } = require('googleapis');

const SHEET_ID = process.env.GOOGLE_SHEETS_ID;
const TAB = 'Doc Views';

function getSheetsClient() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON not set');
  const creds = JSON.parse(raw);
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

// Throws on failure so callers decide how to respond; never swallowed here.
async function logDocView({ doc, c, ref }) {
  const row = [
    new Date().toISOString(),
    String(doc || '').slice(0, 100),
    String(c || '').slice(0, 100),    // campaign / recipient tag from ?c=
    String(ref || '').slice(0, 200),  // referrer
  ];
  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${TAB}!A:D`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
}

module.exports = { logDocView };
