const MAX = { name: 100, email: 200, company: 150, service: 60, budget: 60, message: 4000 };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oneLine = (s) => String(s).replace(/[\r\n]+/g, ' ');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot: pretend success

  const d = {};
  for (const k of Object.keys(MAX)) d[k] = String(body[k] ?? '').trim().slice(0, MAX[k]);
  if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email) || d.message.length < 20) {
    return res.status(400).json({ error: 'Please check the form fields.' });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error('contact: RESEND_API_KEY or CONTACT_TO_EMAIL is not set');
    return res.status(500).json({ error: 'The form is not configured yet.' });
  }

  let stored = false;
  if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/enquiries`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(d),
      });
      stored = r.ok;
      if (!r.ok) console.error('contact: supabase', r.status, await r.text());
    } catch (e) {
      console.error('contact: supabase error', e);
    }
  }

  let emailed = false;
  try {
    const rows = [['Name', d.name], ['Email', d.email], ['Company', d.company || '-'], ['Service', d.service], ['Budget', d.budget || 'not shared']];
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL || 'SDN AI Solutions <onboarding@resend.dev>',
        to: [CONTACT_TO_EMAIL],
        reply_to: d.email,
        subject: oneLine(`New enquiry: ${d.service} from ${d.name}`),
        text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${d.message}`,
        html: rows.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('') + `<p style="white-space:pre-wrap">${esc(d.message)}</p>`,
      }),
    });
    emailed = r.ok;
    if (!r.ok) console.error('contact: resend', r.status, await r.text());
  } catch (e) {
    console.error('contact: resend error', e);
  }

  if (!emailed && !stored) return res.status(502).json({ error: 'Could not send your enquiry right now.' });
  return res.status(200).json({ ok: true });
};
