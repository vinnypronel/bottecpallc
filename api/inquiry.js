import { verifyTurnstile } from '../server/turnstile.js';
import { handleInquiry } from '../server/inquiry.js';

export default async function inquiry(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const status = await handleInquiry(req, {
    env: process.env,
    send: fetch,
    verify: verifyTurnstile,
  });
  res.status(status).json({ ok: status === 200 });
}
