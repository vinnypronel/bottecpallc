import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const site = 'https://bottecpa.com';
const routes = ['/', '/about/', '/contact/', '/faq/', '/what-to-bring/', '/privacy/', '/disclaimer/'];

test('Cloudflare launch build rejects missing and test site keys', () => {
  const env = { ...process.env, CF_LAUNCH_BUILD: '1', DEPLOYMENT_STAGE: 'production', PUBLIC_SITE_MODE: 'production',
    RESEND_API_KEY: '', INQUIRY_FROM: '', PUBLIC_TURNSTILE_SITEKEY: '', TURNSTILE_SECRET: '', TURNSTILE_HOSTNAMES: '' };
  const check = () => execFileSync(process.execPath, ['astro.config.mjs'], { env, stdio: 'pipe' });
  assert.throws(check, /Missing or invalid production inquiry settings/);
  Object.assign(env, { RESEND_API_KEY: 'sample', INQUIRY_FROM: 'test@example.com', TURNSTILE_HOSTNAMES: 'bottecpa.com',
    PUBLIC_TURNSTILE_SITEKEY: '1x00000000000000000000AA', TURNSTILE_SECRET: '1x0000000000000000000000000000000AA' });
  assert.throws(check, /Missing or invalid production inquiry settings/);
});

for (const mode of ['preview', 'production']) {
  test(mode + ' build checks metadata, sitemap, structured data and inquiry mode', t => {
    const out = mkdtempSync(join(tmpdir(), 'botte-check-'));
    t.after(() => rmSync(out, { recursive: true, force: true }));
    execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', out], {
      env: { ...process.env, CF_LAUNCH_BUILD: '1', PUBLIC_SITE_MODE: mode, PUBLIC_TURNSTILE_SITEKEY: '0xSamplePublicKeyForBuildTests', PUBLIC_PREVIEW_ORIGIN: 'https://botte-cpa-demo.pronelweb.workers.dev' },
    });
    const read = file => readFileSync(join(out, file), 'utf8');
    const production = mode === 'production';
    const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    assert.deepEqual(urls.sort(), routes.map(path => site + path).sort());
    assert.ok(read('robots.txt').includes('Sitemap: ' + site + '/sitemap.xml'));
    const titles = new Set(), descriptions = new Set();
    for (const route of routes) {
      const html = read(route + 'index.html');
      assert.ok(html.includes('rel="canonical" href="' + site + route + '"'), route);
      assert.ok(html.includes('name="robots" content="' + (production ? 'index,follow,max-image-preview:large' : 'noindex,nofollow') + '"'));
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
      descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'];
      assert.ok(graph.some(item => item['@type'] === 'AccountingService' && item.email === 'nick@bottecpa.com'));
      assert.ok(graph.some(item => item.url === site + route));
      assert.equal(html.includes('id="send-inquiry"'), production);
      assert.equal(html.includes('Demo only'), !production);
      if (production) {
        assert.ok(html.includes('data-sitekey="0xSamplePublicKeyForBuildTests"'));
        assert.ok(html.includes('property="og:url" content="' + site + route + '"'));
        assert.ok(html.includes('property="og:image" content="' + site + '/media/botte-share.jpg'));
        assert.doesNotMatch(html, /vercel\.app|This sample stays|preview form|sample entries/i);
      }
    }
    assert.equal(titles.size, routes.length);
    assert.equal(descriptions.size, routes.length);
    assert.match(read('404.html'), /noindex,nofollow/);
    assert.ok(readFileSync(join(out, 'media/botte-share.jpg')).length > 1000);
  });
}
