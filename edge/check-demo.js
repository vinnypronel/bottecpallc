import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';

const base = 'https://botte-cpa-demo.pronelweb.workers.dev';
const sha = process.env.GITHUB_SHA;
assert.match(sha, /^[a-f0-9]{40}$/);
for (let i = 0; i < 15; i++) {
  const response = await fetch(base + '/?rev=' + sha, { signal: AbortSignal.timeout(10000) });
  if (response.headers.get('x-demo-revision') === sha) {
    assert.equal(response.status, 200);
    assert.match(response.headers.get('x-robots-tag'), /noindex/);
    const html = await response.text();
    assert.match(html, /Demo only/);
    assert.doesNotMatch(html, /id="send-inquiry"/);
    const api = await fetch(base + '/api/inquiry');
    assert.equal(api.status, 405);
    assert.deepEqual(await api.json(), { ok: false });
    console.log('Verified demo revision', sha);
    break;
  }
  if (i === 14) throw new Error('Demo is not serving the expected revision');
  await wait(4000);
}
