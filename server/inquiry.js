import { preferences, serviceOptions, topics } from '../src/data/inquiry.js';

const recipient = 'nick@bottecpa.com';
const email = /^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const fields = new Set(['topic', 'services', 'name', 'contact', 'method', 'preference', 'note', 'website', 'id', 'token']);
const attempts = new Map();

// Per-instance burst limit. Turnstile independently checks every submission.
function limited(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.until > now) return ++entry.count > 6;
  if (attempts.size >= 4096) attempts.delete(attempts.keys().next().value);
  attempts.set(ip, { count: 1, until: now + 60_000 });
  return false;
}

function message(data, from) {
  if (!data || typeof data !== 'object' || Object.keys(data).some(k => !fields.has(k))) return;
  const { topic, services, name, contact, method, preference, note, website, id } = data;
  if (![topic, name, contact, method, preference, note, website, id].every(v => typeof v === 'string')) return;
  if (website || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) return;
  if (!Object.hasOwn(topics, topic) || !preferences.includes(preference)) return;
  const choices = serviceOptions[topic] ?? [];
  if (!Array.isArray(services) || !!choices.length !== !!services.length ||
      services.length > choices.length || new Set(services).size !== services.length ||
      services.some(v => !choices.includes(v)) || (services.length > 1 && services.includes('I’m not sure'))) return;
  if (!name.trim() || name.length > 100 || /[\x00-\x1f\x7f]/.test(name + contact) ||
      note.length > 500 || /https?:\/\/|www\.|\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/i.test(name + '\n' + note)) return;
  if (method === 'email') {
    if (contact.length > 254 || !email.test(contact)) return;
  } else if (method !== 'phone' || contact.length > 32 || !/^\+?[\d(). -]+$/.test(contact) ||
             !/^\d{7,15}$/.test(contact.replace(/\D/g, ''))) return;

  const reply = method === 'email' ? 'Email' : 'Call';
  return {
    from: 'Botte CPA Website <' + from + '>',
    to: [recipient],
    ...(method === 'email' && { reply_to: contact }),
    subject: reply + ' request — ' + topics[topic],
    text: [
      'Name: ' + name.trim(), reply + ': ' + contact,
      'Service: ' + topics[topic], services.length && 'Details: ' + services.join(', '),
      'Meeting preference: ' + preference, note.trim() && '\nVisitor note:\n' + note.trim(),
    ].filter(Boolean).join('\n'),
  };
}

export async function handleInquiry(req, { env, send, verify }) {
  try {
    if (req.method !== 'POST') return 405;
    const h = req.headers;
    if (h.origin !== 'https://bottecpa.com' || h.host !== 'bottecpa.com') return 403;
    if (h['content-type']?.split(';')[0] !== 'application/json') return 415;
    if (Number(h['content-length']) > 8192) return 413;
    if (limited(h['cf-connecting-ip'] || 'unknown')) return 429;
    const data = req.body;
    if (!data || new TextEncoder().encode(JSON.stringify(data)).length > 8192) return 400;
    const mail = message(data, env.INQUIRY_FROM);
    if (!mail) return 400;
    if (env.PUBLIC_SITE_MODE !== 'production' || env.DEPLOYMENT_STAGE !== 'production' ||
        !env.RESEND_API_KEY || !email.test(env.INQUIRY_FROM || '')) return 503;
    if (await verify(data.token, env) !== true) return 403;
    const key = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.id + JSON.stringify(mail)))), byte => byte.toString(16).padStart(2, '0')).join('');
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'inquiry/' + key,
      },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return 502;
    return (await response.json())?.id ? 200 : 502;
  } catch {
    // Never log visitor details, tokens or provider responses.
    return 503;
  }
}
