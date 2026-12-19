// Only the canonical site can submit. Preview and localhost are never production hosts.
export async function verifyTurnstile(token, env, request = fetch) {
  const hosts = new Set((env.TURNSTILE_HOSTNAMES || '').split(',').map(s => s.trim()).filter(Boolean));
  if (!env.TURNSTILE_SECRET || hosts.size !== 1 || !hosts.has('bottecpa.com') ||
      typeof token !== 'string' || !token.trim() || token.length > 2048) return false;
  try {
    const response = await request('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.success === true && result.action === 'inquiry' && hosts.has(result.hostname);
  } catch {
    return false;
  }
}
