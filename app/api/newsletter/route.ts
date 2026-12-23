import {createHash} from 'node:crypto';
import {newsletterConfigured} from '../../../lib/newsletter';
import {readLanguage} from '../../../lib/language';
const attempts = new Map<string, {count: number; reset: number}>();
function allowed(key: string, limit: number, window: number) {
  const now = Date.now();
  for (const [id, value] of attempts) if (value.reset <= now) attempts.delete(id);
  if (attempts.size > 10000) return false;
  const value = attempts.get(key) ?? {count: 0, reset: now + window};
  value.count++; attempts.set(key, value);
  return value.count <= limit;
}
export async function POST(request: Request) {
  const headers = {'Cache-Control': 'no-store'};
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, {status: 403, headers});
  if (!newsletterConfigured()) return new Response(null, {status: 503, headers});
  if (!request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, {status: 415, headers});
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  if (!allowed('ip:' + ip, 10, 15 * 60 * 1000)) return new Response(null, {status: 429, headers});
  let input;
  try { const text = await request.text(); if (text.length > 4096) return new Response(null, {status: 413, headers}); input = JSON.parse(text); }
  catch { return new Response(null, {status: 400, headers}); }
  if (input?.website) return Response.json({ok: true}, {headers});
  const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (input?.consent !== true || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response(null, {status: 400, headers});
  if (!allowed('email:' + createHash('sha256').update(email).digest('hex'), 3, 60 * 60 * 1000)) return new Response(null, {status: 429, headers});
  try {
    const lang = readLanguage(input.lang);
    const response = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST', headers: {'Content-Type': 'application/json', 'api-key': process.env.BREVO_API_KEY!},
      body: JSON.stringify({email, includeListIds: [Number(process.env.BREVO_LIST_ID)], templateId: Number(process.env.BREVO_DOI_TEMPLATE_ID),
        redirectionUrl: new URL('/newsletter?lang=' + lang, request.url).href, contactPixelTrackingConsent: false}),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return new Response(null, {status: 502, headers});
    return Response.json({ok: true}, {headers});
  } catch { return new Response(null, {status: 502, headers}); }
}
