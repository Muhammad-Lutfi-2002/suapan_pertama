export function json(data: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers);
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(data), { status: init?.status ?? 200, headers });
}

export function clientError(
  code: string,
  error: string,
  status = 400,
  extra?: Record<string, unknown>
): Response {
  return json({ ok: false, code, error, ...extra }, { status });
}

export function methodNotAllowed(allowed: string[]): Response {
  return json({ ok: false, error: 'Metode tidak didukung.' }, { status: 405, headers: { allow: allowed.join(', ') } });
}

/** Origin that serves the app, taken from the trusted proxy headers or request URL. */
export function resolveOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const proto =
    forwardedProto === 'https' || forwardedProto === 'http' ? forwardedProto : url.protocol.replace(':', '');
  const host =
    forwardedHost && /^[a-z0-9.\-:[\]]+$/i.test(forwardedHost) ? forwardedHost : url.host;
  return `${proto}://${host}`;
}
