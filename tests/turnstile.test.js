import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyTurnstile } from '../server/turnstile.js';

const env = { TURNSTILE_HOSTNAMES: 'bottecpa.com', TURNSTILE_SECRET: 'test-only' };
const valid = { success: true, action: 'inquiry', hostname: 'bottecpa.com' };

test('Turnstile checks the host, action, token and success flag', async () => {
  let count = 0;
  const check = async (url, opts) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(opts.body.get('secret'), env.TURNSTILE_SECRET);
    assert.equal(opts.body.get('response'), 'sample');
    return Response.json(++count === 1 ? valid : { success: false, 'error-codes': ['timeout-or-duplicate'] });
  };
  assert.equal(await verifyTurnstile('sample', env, check), true);
  assert.equal(await verifyTurnstile('sample', env, check), false);
  for (const change of [{ hostname: 'localhost' }, { hostname: 'example.com' }, { action: 'login' }, { success: 'true' }]) {
    assert.equal(await verifyTurnstile('sample', env, async () => Response.json({ ...valid, ...change })), false);
  }
});

test('Turnstile fails closed for missing credentials, invalid input and API outages', async () => {
  let calls = 0;
  const check = async () => { calls++; return Response.json(valid); };
  for (const token of ['', ' '.repeat(2), null, 'a'.repeat(2049)]) assert.equal(await verifyTurnstile(token, env, check), false);
  for (const change of [{ TURNSTILE_SECRET: '' }, { TURNSTILE_HOSTNAMES: '' }, { TURNSTILE_HOSTNAMES: 'localhost,bottecpa.com' }]) {
    assert.equal(await verifyTurnstile('sample', { ...env, ...change }, check), false);
  }
  assert.equal(calls, 0);
  for (const checkError of [async () => { throw Error(); }, async () => new Response('bad'), async () => Response.json(valid, { status: 503 })]) {
    assert.equal(await verifyTurnstile('sample', env, checkError), false);
  }
});
