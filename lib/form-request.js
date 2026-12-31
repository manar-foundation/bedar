/* ================================================================
   FORM REQUEST HELPERS — reading and validating a form POST.

   The two things `api/contact.js` and `api/newsletter.js` both need
   before they can decide anything: the parsed body, and whether the
   address in it is plausibly an address.

   This file lives in `lib/`, OUTSIDE `src/`, so Vite never sees it —
   the same reason `recaptcha.js` and `supabase-rest.js` do. It is
   imported only by the `api/` handlers, which run in the Vercel
   serverless runtime.

   Nothing in this file sends mail: a submission is SAVED to
   `form_submissions` and read in the dashboard's "طلبات النماذج"
   screen, and that record is the whole delivery mechanism.
   ================================================================ */

/** Parse a JSON body that Vercel may hand us as a raw string. */
export function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

/** Basic RFC-ish email check — enough to reject junk before storing. */
export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Is this a preview or `vercel dev`, rather than the live site?
 *
 * There is one database, so a test message typed into a preview would
 * land among the client's real enquiries. `VERCEL_ENV` is set by the
 * platform; when it is missing the answer is no, because refusing a
 * real visitor is worse than storing a test.
 */
export function isPreview() {
  return ['preview', 'development'].includes(process.env.VERCEL_ENV ?? '');
}

/** Refuse a submission on a preview. True when it was refused. */
export function refusedOnPreview(res) {
  if (!isPreview()) return false;
  res.status(503).json({ error: 'هذه نسخة معاينة، ولا تُحفظ فيها النماذج.', preview: true });
  return true;
}

export default { readBody, isEmail, isPreview, refusedOnPreview };
