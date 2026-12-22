import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../edge/worker.js';

const origin = 'https://bottecpa.com';
const live = { DEPLOYMENT_STAGE: 'production', PUBLIC_SITE_MODE: 'production' };
const post = (body, host = origin) => new Request(host + '/api/inquiry', {
  method: 'POST', headers: { origin, 'content-type': 'application/json' }, body,
});

test('Cloudflare only accepts inquiries on the live domain and blocks demo submissions', async () => {
  for (const [req, env, status] of [
    [post('{}'), {}, 503],
    [post('{}', 'https://demo.example.com'), live, 403],
    [new Request(origin + '/api/inquiry'), live, 405],
    [post('not JSON'), live, 400],
    [post('x'.repeat(8193)), live, 413],
    [post('{}'), live, 400],
  ]) {
    const response = await worker.fetch(req, env);
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), { ok: false });
  }
});

test('Production redirects web aliases while keeping inquiries on the secure apex', async () => {
  for (const host of ['http://bottecpa.com', 'http://www.bottecpa.com', 'https://www.bottecpa.com']) {
    const res = await worker.fetch(new Request(host + '/faq/?a=1&b=2'), live);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), origin + '/faq/?a=1&b=2');
    assert.equal((await worker.fetch(post('{}', host), live)).status, 403);
  }
});

test('Cloudflare passes ordinary paths to the Astro assets', async () => {
  const request = new Request(origin + '/faq/');
  const res = await worker.fetch(request, { ASSETS: { fetch: req => new Response(req.url) } });
  assert.equal(await res.text(), request.url);
});
