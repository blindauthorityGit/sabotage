import {archiveFindPath, archiveFinds} from '../../../lib/archive-finds';
import ListeningRoom from '../../../components/ListeningRoom';
import {displayDate} from '../../../lib/release-display';
import SiteHeader from '../../../components/SiteHeader';
import {notFound} from 'next/navigation';
import DetailHeader from '../../../components/DetailHeader';
import StructuredData from '../../../components/StructuredData';
import {credits, roles} from '../../archive/catalogue';
import archiveData from '../../../lib/archive-data.json';
import type {Track} from '../../../lib/content';
import {getDetails} from '../../../lib/detail-content';
import {contentSlug, newsPath, relatedReleases, releasePath} from '../../../lib/detail-paths';
import {languageHref, readLanguage, tr} from '../../../lib/language';
import {normalizeReleaseTitle} from '../../../lib/release-artwork';
import {absoluteUrl, bandName, pageMetadata, type SearchProps} from '../../../lib/seo';
import {translateText} from '../../../lib/translations';

type Props = SearchProps & {params: Promise<{slug: string}>};

function releaseCredits(slug: string) {
  return credits.filter(([, release]) => release.split(/ · | \/ /).some(part => contentSlug(part.replace(/\s*\(\d{4}\)/g, '')) === slug));
}

export async function generateMetadata({params, searchParams}: Props) {
  const [{slug}, {lang: requested}, {releases}] = await Promise.all([params, searchParams, getDetails()]);
  const release = releases.get(slug);
  if (!release) notFound();
  const lang = readLanguage(requested);
  const title = normalizeReleaseTitle(release.title).toUpperCase();
  const label = release.label ? ` · ${release.label}` : '';
  const description = tr(lang, `Discover ${title} by ${bandName}`, `Entdecke ${title} von ${bandName}`,
    `Découvrez ${title} de ${bandName}`, `Descubre ${title} de ${bandName}`) + label + '.';
  return pageMetadata({
    path: releasePath(release), lang, title: `${title} | ${bandName}`, description, image: release.coverUrl,
    keywords: [title, release.label, release.artist, ...releaseCredits(slug).flatMap(([name]) => name.split(' / '))]
      .filter((term): term is string => Boolean(term)),
  });
}

export default async function ReleasePage({params, searchParams}: Props) {
  const [{slug}, {lang: requested}, {releases, news}] = await Promise.all([params, searchParams, getDetails()]);
  const release = releases.get(slug);
  if (!release) notFound();

  const lang = readLanguage(requested);
  const path = releasePath(release);
  const title = normalizeReleaseTitle(release.title).toUpperCase();
  const description = normalizeReleaseTitle(release.description?.[lang] || translateText(lang, release.description?.en || release.description?.de || ''));
  const matchingCredits = releaseCredits(slug);
  const archiveTracks = archiveData.tracks.filter(track => contentSlug(track.release) === slug);
  const tracks: Track[] = release.tracklist?.length ? release.tracklist : archiveTracks.map(track => ({
    title: track.version ? `${track.title} (${track.version})` : track.title,
  }));
  const finds = archiveFinds.filter(item => item.release === slug);
  const articles = Array.from(news).filter(([key]) => relatedReleases[key]?.includes(slug));

  const historyLinks = {
    tumulte: {
      anchor: 'tumulte-promocard',
      label: tr(lang, 'Original TUMULTE promo card', 'Original-Promokarte zu TUMULTE',
        'Carte promo originale de TUMULTE', 'Tarjeta promocional original de TUMULTE'),
    },
    pankow: {anchor: 'pankow', label: tr(lang, 'The sessions with PANKOW', 'Die Aufnahmen mit PANKOW',
      'Les sessions avec PANKOW', 'Las sesiones con PANKOW')},
    front242: {anchor: 'front-242', label: tr(lang, 'The collaboration with FRONT 242', 'Die Zusammenarbeit mit FRONT 242',
      'La collaboration avec FRONT 242', 'La colaboración con FRONT 242')},
  };
  const historyLink = slug === 'tumulte' ? historyLinks.tumulte
    : ['annorlunda', 'les-enfants-sauvages'].includes(slug) ? historyLinks.pankow
    : ['sexploitation-cinema', 'sexploitation-cinema-limited-edition', 'goddess', 'schlager'].includes(slug) ? historyLinks.front242
    : undefined;

  return <>
  <SiteHeader lang={lang} path={path}/>
  <main className="site-content manifesto detail-page" lang={lang}>
    <StructuredData data={{
      '@type': 'MusicRelease', name: title, url: absoluteUrl(languageHref(path, lang)),
      image: release.coverUrl ? absoluteUrl(release.coverUrl) : undefined,
      datePublished: release.originalReleaseDate || release.digitalReReleaseDate,
      recordLabel: release.label ? {'@type': 'Organization', name: release.label} : undefined,
      releaseOf: {'@type': 'MusicAlbum', name: title, byArtist: {'@type': 'MusicGroup', name: normalizeReleaseTitle(release.artist || bandName)}},
    }}/>
    <DetailHeader lang={lang} back={release.category === 'current' ? '/#current-releases' : '/#catalogue'}
      label={release.category === 'current' ? 'RELEASES' : 'BACK CATALOGUE'} title={title}/>
    <div className="manifesto-prose release-detail">
      {release.coverUrl && <img className="release-detail-cover" src={release.coverUrl} alt={title}/>}
      <dl className="release-metadata">
        <dt>{tr(lang, 'Original release', 'Erstveröffentlichung', 'Sortie originale', 'Lanzamiento original')}</dt><dd>{displayDate(release.originalReleaseDate, lang) || tr(lang, 'Not yet confirmed', 'Noch nicht bestätigt', 'Non confirmé', 'Sin confirmar')}</dd>
        <dt>{tr(lang, 'Digital release', 'Digitale Veröffentlichung', 'Sortie numérique', 'Lanzamiento digital')}</dt><dd>{displayDate(release.digitalReReleaseDate, lang) || tr(lang, 'Not yet confirmed', 'Noch nicht bestätigt', 'Non confirmé', 'Sin confirmar')}</dd>
        <dt>{tr(lang, 'Original label', 'Original-Label', 'Label original', 'Sello original')}</dt><dd>{release.originalLabel || tr(lang, 'Not yet confirmed', 'Noch nicht bestätigt', 'Non confirmé', 'Sin confirmar')}</dd>
        <dt>{tr(lang, 'Digital label', 'Digitales Label', 'Label numérique', 'Sello digital')}</dt><dd>{release.label || tr(lang, 'Not yet confirmed', 'Noch nicht bestätigt', 'Non confirmé', 'Sin confirmar')}</dd>
      </dl>
      {release.metadataNote?.[lang] && <p>{release.metadataNote[lang]}</p>}
      {description && <div className="release-description">{description.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
      <ListeningRoom lang={lang} release={slug}/>
      {(['stream', 'download', 'other'] as const).map(kind => {
        const links = release.links?.filter(link => link.enabled !== false && link.url &&
          (kind === 'download' ? link.kind === 'download' || /bandcamp/i.test(link.url)
            : kind === 'stream' ? link.kind === 'stream' && !/bandcamp/i.test(link.url)
            : link.kind !== 'stream' && link.kind !== 'download' && !/bandcamp/i.test(link.url))) ?? [];
        if (kind === 'other' && !links.length) return null;
        return <section key={kind}><h2>{kind === 'stream' ? 'STREAMING' : kind === 'download' ? 'DOWNLOADS' : 'LINKS'}</h2>
          {links.length ? links.map(link => <p key={link.url}><a className="textlink" href={link.url}>{translateText(lang, link.label)} ↗</a></p>)
            : kind !== 'other' && <p>{tr(lang, 'No verified link available yet.', 'Noch kein bestätigter Link verfügbar.', 'Aucun lien confirmé disponible.', 'Aún no hay un enlace confirmado.')}</p>}
        </section>;
      })}
      <section><h2>TRACKLIST</h2>{tracks.length ? <ol>{tracks.map((track, index) => <li key={index}>{track.title}
        {track.duration && <> · <span>{track.duration}</span></>}
        {track.bandcampUrl && <> · <a href={track.bandcampUrl} aria-label={`${track.title} · Bandcamp`}>Bandcamp ↗</a></>}
      </li>)}</ol> : <p>{tr(lang, 'Tracklist not yet verified for this edition.', 'Tracklist dieser Ausgabe noch nicht bestätigt.', 'Liste des titres de cette édition non confirmée.', 'Lista de temas de esta edición sin confirmar.')}</p>}</section>
      <section><h2>CREDITS</h2>
        {release.creditText && <p style={{whiteSpace: 'pre-line'}}>{release.creditText}</p>}
        {!!matchingCredits.length && <ul>{matchingCredits.map(([name, work, role]) =>
          <li key={`${name}:${work}:${role}`}><strong>{name}</strong> · {roles[role][lang]}<br/>{work}</li>)}</ul>}
        {!release.creditText && !matchingCredits.length && <p>{tr(lang, 'Credits not yet verified.', 'Credits noch nicht bestätigt.', 'Crédits non confirmés.', 'Créditos sin confirmar.')}</p>}
      </section>
      {!!release.sources?.length && <details><summary>{tr(lang, 'Sources', 'Quellen', 'Sources', 'Fuentes')}</summary><ul>{release.sources.map(source =>
        <li key={source.url}><a href={source.url}>{source.label} ↗</a></li>)}</ul></details>}
      {!!finds.length && <section><h2>{tr(lang, 'ARCHIVE FINDS', 'FUNDSTÜCKE', 'OBJETS D’ARCHIVE', 'HALLAZGOS')}</h2><ul>{finds.map(item => <li key={item.id}><a className="textlink" href={languageHref(archiveFindPath(item),lang)}>{item.title} →</a></li>)}</ul></section>}
      {articles.length > 0 && <section><h2>NEWS</h2><ul>{articles.map(([key, item]) =>
        <li key={key}><a className="textlink" href={languageHref(newsPath(item), lang)}>{normalizeReleaseTitle(item.title)} →</a></li>)}</ul></section>}
      {historyLink && <p><a className="textlink" href={languageHref('/archive/history#' + historyLink.anchor, lang)}>
        {historyLink.label} →
      </a></p>}
      <p><a className="textlink" href={languageHref('/archive/history#credits', lang)}>ARCHIVE CREDITS →</a></p>
    </div>
  </main>
  </>;
}
