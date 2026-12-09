'use server';
import {redirect} from 'next/navigation';
import {headers} from 'next/headers';
import {endPromoSession, passwordMatches, startPromoSession} from '../../lib/promo-auth';
import {languageHref, readLanguage} from '../../lib/language';

// A strong shared secret is mandatory. Limit repeated attempts on this server instance.
const attempts = new Map<string, {count: number; reset: number}>();
export async function login(form: FormData) {
  const lang = readLanguage(String(form.get('lang') ?? 'en'));
  const path = languageHref('/promo', lang);
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  for (const [key, value] of attempts) if (value.reset <= now) attempts.delete(key);
  const entry = attempts.get(ip) ?? {count: 0, reset: now + 15 * 60 * 1000};
  if (entry.count >= 5 || attempts.size >= 10000) redirect(path + (path.includes('?') ? '&' : '?') + 'error=retry');
  entry.count++; attempts.set(ip, entry);
  const password = form.get('password');
  if (typeof password !== 'string' || password.length > 512 || !passwordMatches(password)) redirect(path + (path.includes('?') ? '&' : '?') + 'error=login');
  attempts.delete(ip);
  await startPromoSession();
  redirect(path);
}
export async function logout() { await endPromoSession(); redirect('/promo'); }
