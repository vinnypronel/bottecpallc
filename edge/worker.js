import { handleInquiry } from '../server/inquiry.js';
import { verifyTurnstile } from '../server/turnstile.js';

function result(status) {
  return Response.json({ ok: status === 200 }, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (env.DEPLOYMENT_STAGE === 'production' &&
        (url.hostname === 'www.bottecpa.com' || url.hostname === 'bottecpa.com') &&
        url.origin !== 'https://bottecpa.com') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return result(403);
      return Response.redirect('https://bottecpa.com' + url.pathname + url.search, 301);
    }
    if (url.pathname !== '/api/inquiry') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') {
      const response = result(405);
      if (env.DEPLOYMENT_STAGE === 'demo' && env.DEMO_REVISION) {
        response.headers.set('X-Demo-Revision', env.DEMO_REVISION);
      }
      return response;
    }
    if (url.origin !== 'https://bottecpa.com' || request.headers.get('origin') !== url.origin) return result(403);
    if (env.DEPLOYMENT_STAGE !== 'production' || env.PUBLIC_SITE_MODE !== 'production') return result(503);
    const headers = Object.fromEntries(request.headers);
    headers.host = url.host;
    if (headers['content-type']?.split(';')[0] !== 'application/json') return result(415);
    if (Number(headers['content-length']) > 8192) return result(413);
    if (!request.body) return result(400);
    const decoder = new TextDecoder();
    let bytes = 0;
    let raw = '';
    try {
      for await (const chunk of request.body) {
        bytes += chunk.byteLength;
        if (bytes > 8192) return result(413);
        raw += decoder.decode(chunk, { stream: true });
      }
      const body = JSON.parse(raw + decoder.decode());
      return result(await handleInquiry({ method: request.method, headers, body }, {
        env, send: fetch, verify: verifyTurnstile,
      }));
    } catch {
      return result(400);
    }
  },
};
