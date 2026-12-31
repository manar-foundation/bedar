/* ================================================================
   NEW-ENQUIRY ALERT — an email that says "look at the dashboard".

   The stored row is the delivery (see `api/contact.js`); this is only
   the tap on the shoulder. Two rules follow from that:

     • It NEVER fails a submission. The enquiry is already saved when
       this runs, so every problem here is logged and swallowed, and a
       slow provider is cut off after a few seconds.
     • It carries NO visitor data. Name, address and message stay in
       the database behind the dashboard login; the email holds a
       link. An inbox is copied, forwarded and never purged.

   Sent through Mailjet, whose DKIM record bedar.org already
   publishes. OFF until all four variables are set — see
   `.env.example`.
   ================================================================ */

const ENDPOINT = 'https://api.mailjet.com/v3.1/send';
const TIMEOUT_MS = 4000;

function config() {
  const { MAILJET_API_KEY, MAILJET_SECRET_KEY, NOTIFY_FROM, NOTIFY_TO } = process.env;
  const to = String(NOTIFY_TO ?? '')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean);
  if (!MAILJET_API_KEY || !MAILJET_SECRET_KEY || !NOTIFY_FROM || !to.length) return null;
  return { key: MAILJET_API_KEY, secret: MAILJET_SECRET_KEY, from: NOTIFY_FROM.trim(), to };
}

/**
 * Tell the team a contact request arrived. Always resolves.
 *
 * @param origin where the dashboard is, for the link
 */
export async function notifyNewContact(origin) {
  const settings = config();
  if (!settings) return { sent: false, reason: 'not-configured' };

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        'content-type': 'application/json',
        authorization: `Basic ${Buffer.from(`${settings.key}:${settings.secret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        Messages: [
          {
            From: { Email: settings.from, Name: 'موقع بدار' },
            To: settings.to.map((Email) => ({ Email })),
            Subject: 'طلب تواصل جديد على موقع بدار',
            TextPart: `وصل طلب جديد من نموذج التواصل.\n\nلقراءته والرد عليه:\n${origin}/admin/submissions`,
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Mailjet answered ${res.status}`);
    return { sent: true };
  } catch (err) {
    console.error('contact alert not sent (the request itself is saved):', err.message);
    return { sent: false, reason: 'failed' };
  }
}
