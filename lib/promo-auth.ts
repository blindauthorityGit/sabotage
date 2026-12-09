import 'server-only';
import {createHmac, timingSafeEqual} from 'node:crypto';
import {cookies} from 'next/headers';

const cookieName = 'sabotage-promo';
const lifetime = 8 * 60 * 60;
const signature = (value: string, password: string) => createHmac('sha256', password).update('promo-session:' + value).digest('hex');
export const promoConfigured = () => (process.env.PROMO_PASSWORD?.length ?? 0) >= 20;
export function passwordMatches(input: string) {
  if (!promoConfigured()) return false;
  const expected = signature('password', process.env.PROMO_PASSWORD!);
  return timingSafeEqual(Buffer.from(signature('password', input)), Buffer.from(expected));
}
export async function promoAuthorized() {
  if (!promoConfigured()) return false;
  const token = (await cookies()).get(cookieName)?.value ?? '';
  const [expires, mac] = token.split('.');
  if (!/^\d+$/.test(expires ?? '') || !/^[a-f0-9]{64}$/.test(mac ?? '')) return false;
  const remaining = Number(expires) - Math.floor(Date.now() / 1000);
  return remaining > 0 && remaining <= lifetime && timingSafeEqual(Buffer.from(mac), Buffer.from(signature(expires, process.env.PROMO_PASSWORD!)));
}
export async function startPromoSession() {
  const expires = String(Math.floor(Date.now() / 1000) + lifetime);
  (await cookies()).set(cookieName, `${expires}.${signature(expires, process.env.PROMO_PASSWORD!)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/promo', maxAge: lifetime,
  });
}
export async function endPromoSession() { (await cookies()).delete(cookieName); }
