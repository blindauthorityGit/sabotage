import type {Release} from './content';
import {releaseSlug} from './detail-paths';
import {releaseStreaming} from './release-links';
import research from './release-research.json';

// Edition-specific findings: never inherit the standard album’s links for a limited edition.
export function enrichRelease(release: Release): Release {
  const entry = (research as Record<string, Partial<Release>>)[releaseSlug(release)];
  const streaming = releaseStreaming[releaseSlug(release)] ?? [];
  if (!entry && !streaming.length) return release;
  const labels = new Set(streaming.map(link => link.label));
  const links = [...(release.links ?? []).filter(link => !labels.has(link.label)), ...(entry?.links ?? []), ...streaming];
  return {...release, ...entry, links: links.filter((link, index) =>
    links.findIndex(other => other.url === link.url) === index)};
}
