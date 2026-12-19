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

Run `npm test` to exercise the inquiry handler with mocked providers and build both versions in isolated temporary folders. No email is sent. A static Astro preview alone cannot serve the Vercel function at `/api/inquiry`.

Keep the site in demo mode until commercial hosting, both hostnames and sender verification are ready. Use `bottecpa.com` as the primary hostname and redirect `www` to it. Only requests from the canonical HTTPS origin can send. All Vercel-hosted demo aliases should return a noindex header.

In Resend, add the proposed sending subdomain `notify.bottecpa.com`. Have the DNS team apply only the exact sending records Resend generates for that subdomain. Leave Microsoft 365 mail routing, root SPF, other verification records and nameservers intact. Verify the domain before enabling delivery. The office recipient is fixed at `nick@bottecpa.com`. Email requests set the visitor as Reply-To. Callback requests include the phone number in the message.

Set these variables in the Vercel Production environment only. Keep secrets in the platform's secret store.

| Name | Value |
| --- | --- |
| RESEND_API_KEY | Sending-only key scoped to the verified sender domain |
| INQUIRY_FROM | Bare verified sender address, proposed `inquiries@notify.bottecpa.com` |
| PUBLIC_TURNSTILE_SITEKEY | Public key for the managed widget |
| TURNSTILE_SECRET | Private widget secret |
| TURNSTILE_HOSTNAMES | `bottecpa.com` only |
| PUBLIC_SITE_MODE | Set to `production` last, once ready to launch |

Turnstile uses action `inquiry`. The server verifies success, action and hostname before contacting Resend. The local burst limiter operates per function instance. The form rejects links and obvious SSN patterns, but cannot identify every sensitive detail. Do not use it to receive tax records.

Redeploy after changing environment variables. Test both hostnames, HTTPS, redirects, canonical URLs, production robots directives, sitemap, social image and the form with simulated delivery only. Real receipt and production-widget replay checks remain separate from simulated tests. Submit the sitemap in Search Console after launch.
