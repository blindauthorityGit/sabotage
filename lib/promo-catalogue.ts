import 'server-only';
import type {Localized} from './content';
export type PromoFile = {id: string; label: string; filename: string; blobPath: string; contentType: string; sizeBytes: number; duration?: string; sampleRate?: number; bitDepth?: number};
export type PromoPackage = {id: string; title: string; releaseDate: string; description?: Localized; credits: string; files: PromoFile[]};
const types = new Set(['audio/wav', 'application/zip', 'application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const idPattern = /^[a-z0-9][a-z0-9-]{0,100}$/;
export function parsePromoCatalogue(value: string): PromoPackage[] {
  try {
    const packages: PromoPackage[] = JSON.parse(value);
    if (!Array.isArray(packages) || packages.length > 100) return [];
    const ids = new Set<string>();
    for (const pack of packages) {
      if (!idPattern.test(pack.id) || typeof pack.title !== 'string' || typeof pack.credits !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(pack.releaseDate) || !Array.isArray(pack.files) || !pack.files.length) return [];
      for (const file of pack.files) {
        if (!idPattern.test(file.id) || ids.has(file.id) || typeof file.label !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._ -]{0,180}$/.test(file.filename)
          || typeof file.blobPath !== 'string' || !file.blobPath.startsWith('promo/') || /\.\.|[\\?#\x00-\x1f]/.test(file.blobPath)
          || !types.has(file.contentType) || !Number.isSafeInteger(file.sizeBytes) || file.sizeBytes <= 0) return [];
        if (file.contentType === 'audio/wav' && (!Number.isInteger(file.sampleRate) || file.sampleRate! <= 0 || !Number.isInteger(file.bitDepth) || file.bitDepth! <= 0 || !/^\d+:\d{2}$/.test(file.duration ?? ''))) return [];
        ids.add(file.id);
      }
    }
    return packages;
  } catch { return []; }
}
export function getPromoPackages() { return parsePromoCatalogue(process.env.PROMO_PACKAGES_JSON ?? '[]'); }
