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

## Production checks

Only an explicit PUBLIC_SITE_MODE=production static build enables indexing. This setting does not activate delivery. Confirm the domain and mailbox setup, preserve mail DNS, implement server validation and spam controls, and verify receipt for both inquiry methods before enabling live submissions. Check the domain redirects, canonical URLs, sitemap, link preview and mobile Safari on the intended host. Verify business profiles on Google, Apple and Bing including any previous practice listing. Connect Search Console and submit the sitemap after launch.
