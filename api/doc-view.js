'use strict';
// Vercel API route — POST /api/doc-view
// Logs an insights page view to the "Doc Views" tab via lib/doc-log.js.

const { logDocView } = require('../lib/doc-log');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method Not Allowed');
  }

  // sendBeacon posts a Blob; Vercel may leave body as string.
  let data = req.body || {};
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (_) { data = {}; }
  }

  const doc = String(data.doc || '').slice(0, 100);
  if (!doc) return res.status(400).send('Missing doc');

  try {
    await logDocView({ doc, c: data.c, ref: data.ref });
  } catch (err) {
    console.error('doc-view append failed:', err.message);
    return res.status(500).send('Log failed');
  }
  return res.status(204).end();
};
