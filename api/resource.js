'use strict';
// Vercel API route — GET /resources/:slug?c=<tag>
// Logs the click to "Doc Views", then 302s to the PDF in /resources/pdf/.
// Unknown slugs get 404, so the log only holds real documents.

const { logDocView } = require('../lib/doc-log');

const RESOURCES = new Set([
  'benefits-transparency-audit',
  'brandable-claim-kit',
  'charter-school-lender-insurance-checklist',
  'do-insurance-checklist',
  'founder-timeline',
  'hired-and-non-owned-auto',
  'insurance-rubric',
  'maternity-leave-checklist',
  'renewal-report-card',
  'risk-management-training-resource-guide',
]);

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).send('Method Not Allowed');
  }

  const slug = String(req.query.slug || '');
  if (!RESOURCES.has(slug)) return res.status(404).send('Not found');

  try {
    await logDocView({
      doc: `resource:${slug}`,
      c: req.query.c,
      ref: req.headers.referer,
    });
  } catch (err) {
    // Log the failure but still send the prospect to the document.
    console.error('resource view log failed:', err.message);
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', `/resources/pdf/${slug}.pdf`);
  return res.status(302).end();
};
