import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => {
  const live = mode === 'launch';
  return {
    worker: {
      name: live ? 'botte-cpa' : 'botte-cpa-demo',
      entrypoint: './worker.js',
      compatibilityDate: '2026-12-18',
      workersDev: !live,
      ...(live ? { domains: ['bottecpa.com', 'www.bottecpa.com'] } : {}),
      previewUrls: false,
      observability: { enabled: true, logs: { invocationLogs: false } },
      // Canonicalize www and HTTP before serving production assets.
      assets: { runWorkerFirst: live ? true : ['/api/*'], notFoundHandling: '404-page' },
      env: {
        ASSETS: bindings.assets(),
        DEPLOYMENT_STAGE: bindings.text(live ? 'production' : 'demo'),
        PUBLIC_SITE_MODE: bindings.text(live ? 'production' : 'preview'),
        ...(!live && process.env.GITHUB_SHA ? { DEMO_REVISION: bindings.text(process.env.GITHUB_SHA) } : {}),
        ...(live ? { RESEND_API_KEY: bindings.secret(), TURNSTILE_SECRET: bindings.secret() } : {}),
        INQUIRY_FROM: bindings.text('inquiries@notify.bottecpa.com'),
        TURNSTILE_HOSTNAMES: bindings.text('bottecpa.com'),
      },
    },
  };
});
