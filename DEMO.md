# Botte CPA local review

Run `npm run dev -- --host 127.0.0.1` from this folder. The development server defaults to port 4321. To review a static build on Windows:

```powershell
$env:PUBLIC_PREVIEW_ORIGIN = 'http://127.0.0.1:4322'
npm run build
node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4322
```

For another preview host, set PUBLIC_PREVIEW_ORIGIN to its absolute origin before building. The preview is marked noindex by default. Restrict access separately before sharing any nonpublic information. The inquiry dialog only displays a sample. Phone and email links open real apps.

## Review pages

The homepage keeps the numbered services and their inquiry forms. About, FAQ and Contact have separate pages. The printable checklist is available through search and the FAQ and Contact pages. Search is available in the desktop header and mobile menu. Checklist selections stay in the browser.

Service detail pages and other archived pages with an underscore prefix stay out of routing. Chat remains disabled. Check the search index and internal links whenever routes change.

## Owner review before launch

- Confirm the revised portrait caption and short biography. Keep practice transition details out of the public copy.
- Confirm the new-client policy, service area, business and estate services, and which client guides should describe actual engagements.
- Confirm office details, map pin, holidays, seasonal hours and dates, document transfer options and quote language.
- Keep the estimator out of navigation until the firm approves its tax year, calculations and assumptions. Retain the original internal pricing questions outside the website.
- Review legal pages and update them for any change to delivery, storage, analytics or processors.

## Cloudflare hosting

The public demo is https://botte-cpa-demo.pronelweb.workers.dev/ in the Pronelweb account. Pushes to main run the Cloudflare demo workflow in GitHub Actions. It tests both modes, publishes only the preview package and verifies the deployed revision. The repository secret CLOUDFLARE_DEMO_API_TOKEN is limited to the demo Worker. The workflow can also be run manually on main. Production deployment remains separate.

Run npm test for both site modes and simulated provider checks. Run npm run build:cloudflare to build the preview and package the Worker. From edge, run npx vite preview to test locally and npx cf deploy --prebuilt --dry-run to inspect the package. With the correct Cloudflare account authenticated, npm run deploy:demo from the root rebuilds and deploys the preview Worker. Never upload the repository, secrets, or a launch build to the demo.

## Launch

1. Compare a full current zone export from IT against the pending Cloudflare zone including mail, validation, any subdomains, DNSSEC and sender records. Keep the old website and Microsoft 365 records intact during the nameserver migration. Coordinate registrar changes with IT separately. Reconfirm assigned nameservers before switching.
2. Verify notify.bottecpa.com in Resend. Use a sending-only key limited to that domain. The office recipient is nick@bottecpa.com. The sender is inquiries@notify.bottecpa.com. Do not request tax records in this form.
3. Set PUBLIC_TURNSTILE_SITEKEY to the public key for the existing managed inquiry widget and run npm run build:launch. This generates the separate botte-cpa Worker with workers.dev disabled. Supply TURNSTILE_SECRET and RESEND_API_KEY through Cloudflare secrets only. They are required bindings. Never put secret values in build settings, Git, or logs.
4. Inspect the launch output in edge with npx cf deploy --prebuilt --dry-run. Deploy the reviewed launch package with both secrets configured. Rebuild immediately before deployment because demo and launch share the same output directory.
5. When authorized, attach bottecpa.com to the production Worker and redirect www to the apex preserving paths and queries. Review bot preferences and page insight sharing. Verify HTTPS, redirects, canonical tags, sitemap, robots, mobile and desktop. The API checks the exact origin, hostname and inquiry action. Its burst limiter is per Worker isolate. Keep delivery tests simulated unless explicitly authorized.
