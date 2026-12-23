import {get} from '@vercel/blob';
import {promoAuthorized} from '../../../../lib/promo-auth';
import {getPromoPackages} from '../../../../lib/promo-catalogue';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, {params}: {params: Promise<{id: string}>}) {
  const headers = {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Content-Type-Options': 'nosniff'};
  if (!await promoAuthorized()) return new Response(null, {status: 401, headers});
  const {id} = await params;
  const file = getPromoPackages().flatMap(pack => pack.files).find(file => file.id === id);
  if (!file) return new Response(null, {status: 404, headers});
  try {
    const blob = await get(file.blobPath, {access: 'private'});
    if (!blob || blob.statusCode !== 200) return new Response(null, {status: 404, headers});
    return new Response(blob.stream, {headers: {...headers, 'Content-Type': file.contentType,
      'Content-Length': String(blob.blob.size), 'Content-Disposition': `attachment; filename="${file.filename}"`}});
  } catch { return new Response(null, {status: 503, headers}); }
}
