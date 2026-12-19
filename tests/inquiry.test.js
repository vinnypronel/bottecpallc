import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { handleInquiry } from '../server/inquiry.js';

function fixture() {
  const calls = [];
  const req = {
    headers: { host: 'bottecpa.com', origin: 'https://bottecpa.com', 'content-type': 'application/json', 'cf-connecting-ip': randomUUID() },
    method: 'POST',
    body: { id: randomUUID(), name: 'Sample Client', contact: 'sample@example.com', method: 'email',
      topic: 'personal', services: [], preference: 'Remotely', note: 'Sample only', website: '' },
  };
  const deps = {
    env: { PUBLIC_SITE_MODE: 'production', DEPLOYMENT_STAGE: 'production', RESEND_API_KEY: 'test', INQUIRY_FROM: 'web@example.com' },
    verify: async () => true,
    send: async (url, opts) => {
      calls.push({ url, ...opts, body: JSON.parse(opts.body) });
      return Response.json({ id: 'sample' });
    },
  };
  return { req, deps, calls, run: () => handleInquiry(req, deps) };
}

test('email routes only to the office with a validated reply address and stable retry key', async () => {
  const { run, calls } = fixture();
  assert.equal(await run(), 200);
  assert.equal(await run(), 200);
  const [a,b] = calls;
  assert.equal(a.url, 'https://api.resend.com/emails');
  assert.deepEqual(a.body.to, ['nick@bottecpa.com']);
  assert.equal(a.body.reply_to, 'sample@example.com');
  assert.match(a.body.text, /Remotely/);
  assert.ok(a.headers['Idempotency-Key']);
  assert.equal(a.headers['Idempotency-Key'], b.headers['Idempotency-Key']);
});

test('callback includes the phone and selected services, without a visitor reply address', async () => {
  const { req, run, calls } = fixture();
  Object.assign(req.body, { method: 'phone', contact: '732-555-0101', topic: 'business', services: ['Payroll', 'Bookkeeping'] });
  assert.equal(await run(), 200);
  assert.match(calls[0].body.text, /Call: 732-555-0101/);
  assert.match(calls[0].body.text, /Payroll, Bookkeeping/);
  assert.equal(calls[0].body.reply_to, undefined);
});

test('invalid, sensitive and honeypot submissions never reach email', async () => {
  for (const change of [
    { name: ' ' }, { note: 'https://example.org' }, { note: '000-00-0000' },
    { contact: 'a@b.com\r\nBcc: bad@example.org' }, { method: 'phone', contact: '123' },
    { website: 'filled' }, { topic: 'business' }, { services: ['Payroll'] },
    { topic: 'estate', services: ['Bookkeeping'] }, { topic: '__proto__' },
    { method: 'text' }, { note: 'a'.repeat(501) }, { to: 'other@example.org' },
  ]) {
    const { req, run, calls } = fixture();
    Object.assign(req.body, change);
    assert.equal(await run(), 400);
    assert.equal(calls.length, 0);
  }
});

test('request checks, deployment gates and bot checks fail closed', async () => {
  for (const [modify, status] of [
    [f => f.req.method = 'GET', 405], [f => f.req.headers.origin = 'https://other.example', 403],
    [f => f.req.headers['content-type'] = 'text/plain', 415], [f => f.req.headers['content-length'] = '9500', 413],
    [f => f.deps.env.DEPLOYMENT_STAGE = 'preview', 503], [f => f.deps.env.PUBLIC_SITE_MODE = '', 503],
    [f => f.deps.env.RESEND_API_KEY = '', 503], [f => f.deps.env.INQUIRY_FROM = '', 503],
    [f => f.deps.verify = async () => false, 403],
    [f => f.deps.verify = async () => ({}), 403],
    [f => f.deps.verify = async () => { throw Error(); }, 503],
  ]) {
    const f = fixture();
    modify(f);
    assert.equal(await f.run(), status);
    assert.equal(f.calls.length, 0);
  }
});

test('provider failures and missing message IDs never show success', async () => {
  const { run, deps } = fixture();
  deps.send = async () => Response.json({}, { status: 401 });
  assert.equal(await run(), 502);
  deps.send = async () => Response.json({});
  assert.equal(await run(), 502);
  deps.send = async () => { throw Error(); };
  assert.equal(await run(), 503);
});

test('bursts are limited', async () => {
  const { run, calls } = fixture();
  for (let i = 0; i < 6; i++) await run();
  assert.equal(await run(), 429);
  assert.equal(calls.length, 6);
});
