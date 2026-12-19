import { defineConfig } from 'astro/config';

// Fail the deployment before publishing an indexable site with an unusable form.
if (process.env.VERCEL && process.env.PUBLIC_SITE_MODE === 'production') {
  const { VERCEL_ENV, RESEND_API_KEY, INQUIRY_FROM, PUBLIC_TURNSTILE_SITEKEY, TURNSTILE_SECRET, TURNSTILE_HOSTNAMES } = process.env;
  if (VERCEL_ENV !== 'production' || !RESEND_API_KEY || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(INQUIRY_FROM || '') ||
      !PUBLIC_TURNSTILE_SITEKEY || !TURNSTILE_SECRET || TURNSTILE_HOSTNAMES !== 'bottecpa.com' ||
      /^[123]x0000/.test(PUBLIC_TURNSTILE_SITEKEY) || /^[123]x0000/.test(TURNSTILE_SECRET)) {
    throw new Error('Missing or invalid production inquiry settings. See DEMO.md.');
  }
}

export default defineConfig({
  devToolbar: { enabled: false },
  site: 'https://bottecpa.com',
});

