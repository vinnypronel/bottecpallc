import type { APIRoute } from 'astro';

// Only static page routes belong here. Keep drafts, partials and error pages out.
const paths = Object.keys(import.meta.glob(['./**/*.astro', '!./**/_*.astro', '!./_*/**', '!./404.astro']))
  .map(file => file.slice(1).replace(/(index)?\.astro$/, '/').replace(/\/+/g, '/'))
  .sort();

export const GET: APIRoute = ({ site }) => {
  const entries = paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
