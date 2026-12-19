import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { appendFileSync, readFileSync } from 'node:fs';

const live = process.argv[2] === 'launch';
const env = {
  ...process.env,
  PUBLIC_SITE_MODE: live ? 'production' : 'preview',
  CF_LAUNCH_BUILD: live ? '1' : '0',
};
// Production secrets belong to the Worker, never the frontend build.
delete env.RESEND_API_KEY;
delete env.TURNSTILE_SECRET;
execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], { env, stdio: 'inherit' });
const html = readFileSync('dist/index.html', 'utf8');
if (html.includes('id="send-inquiry"') !== live || html.includes('Demo only') === live) {
  throw new Error('Refusing to package the wrong inquiry mode');
}
if (!live && /^[a-f0-9]{40}$/.test(process.env.GITHUB_SHA || '')) {
  appendFileSync('dist/_headers', '  X-Demo-Revision: ' + process.env.GITHUB_SHA + '\n');
}
execFileSync(process.execPath, [
  resolve('node_modules/vite/bin/vite.js'), 'build', '--mode', live ? 'launch' : 'production',
], { cwd: 'edge', env, stdio: 'inherit' });
