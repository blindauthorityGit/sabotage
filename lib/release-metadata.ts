import type {Release} from './content';
import {releaseSlug} from './detail-paths';
import research from './release-research.json';

// Edition-specific findings: never inherit the standard album’s links for a limited edition.
export function enrichRelease(release: Release): Release {
  const entry = (research as Record<string, Partial<Release>>)[releaseSlug(release)];
  if (!entry) return release;
  const links = [...(release.links ?? []), ...(entry.links ?? [])];
  return {...release, ...entry, links: links.filter((link, index) =>
    links.findIndex(other => other.url === link.url) === index)};
}
