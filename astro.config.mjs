import { defineConfig } from 'astro/config';

// Fail the deployment before publishing an indexable site with an unusable form.
if (process.env.PUBLIC_SITE_MODE === 'production') {
  const { CF_LAUNCH_BUILD, PUBLIC_TURNSTILE_SITEKEY } = process.env;
  if (CF_LAUNCH_BUILD !== '1' || !/^0x[\w-]{20,}$/.test(PUBLIC_TURNSTILE_SITEKEY || '')) {
    throw new Error('Missing or invalid production inquiry settings. See DEMO.md.');
  }
}

export default defineConfig({
  devToolbar: { enabled: false },
  site: 'https://bottecpa.com',
});

