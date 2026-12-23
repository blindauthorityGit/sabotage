import WilfridMoulinProfile from '../../../../components/WilfridMoulinProfile';
import {notFound} from 'next/navigation';
import SiteHeader from '../../../../components/SiteHeader';
import ArchiveImageViewer from '../../../../components/ArchiveImageViewer';
import StructuredData from '../../../../components/StructuredData';
import {archiveFindPath, archiveFinds, getArchiveFind} from '../../../../lib/archive-finds';
import {languageHref, readLanguage, tr} from '../../../../lib/language';
import {absoluteUrl, pageMetadata, type SearchProps} from '../../../../lib/seo';
type Props = SearchProps & {params: Promise<{slug: string}>};
export async function generateMetadata({params, searchParams}: Props) {
  const [{slug}, query] = await Promise.all([params, searchParams]);
  const item = getArchiveFind(slug); if (!item) notFound();
  const lang = readLanguage(query.lang);
  return pageMetadata({path: archiveFindPath(item), lang, title: item.title + ' · ARCHIVE FINDS', description: item.intro[lang], image: item.image});
}
export default async function ArchiveFindPage({params, searchParams}: Props) {
  const [{slug}, query] = await Promise.all([params, searchParams]);
  const item = getArchiveFind(slug); if (!item) notFound();
  const lang = readLanguage(query.lang);
  const related = archiveFinds.filter(entry => entry.id !== item.id && (item.release ? entry.release === item.release : entry.id === 'tumulte-release-information')).slice(0, 3);
  return <><SiteHeader lang={lang} path={archiveFindPath(item)}/><main className="site-content finds-page" lang={lang}>
    <StructuredData data={{'@type': 'CreativeWork', name: item.title, url: absoluteUrl(languageHref(archiveFindPath(item), lang)), image: absoluteUrl(item.image), description: item.intro[lang], creditText: item.credit[lang], identifier: 'ARCHIVE FIND ' + item.number}}/>
    <header className="finds-header"><a className="textlink" href={languageHref('/archive/finds', lang)}>← {tr(lang, 'ALL FINDS', 'ALLE FUNDSTÜCKE', 'TOUS LES OBJETS', 'TODOS LOS HALLAZGOS')}</a><p className="eyebrow red">ARCHIVE FIND {item.number} · {item.kind[lang]}</p><h1>{item.title}</h1><p className="find-date">{item.date[lang]}</p><p>{item.intro[lang]}</p></header>
    <ArchiveImageViewer item={item} lang={lang}/>
    {!!item.additionalImages?.length && <section className="find-extra-images" aria-label={tr(lang, 'More photographs', 'Weitere Fotos', 'Autres photos', 'Más fotos')}>
      {item.additionalImages.map(photo => <figure key={photo.image}><a href={photo.image} target="_blank" rel="noopener noreferrer"><img src={photo.image} width={photo.width} height={photo.height} alt={photo.caption[lang]} loading="lazy"/></a><figcaption>{photo.caption[lang]}<br/>{tr(lang, 'SABOTAGE band archive', 'SABOTAGE-Bandarchiv', 'Archives de SABOTAGE', 'Archivo de SABOTAGE')} · <a className="textlink" href={photo.image} target="_blank" rel="noopener noreferrer">{tr(lang, 'Open full-size image', 'Bild in voller Größe öffnen', 'Ouvrir l’image en taille réelle', 'Abrir imagen a tamaño completo')} ↗</a></figcaption></figure>)}
    </section>}
    {!!item.story.length && <section className="find-story" aria-labelledby="find-story-title"><h2 id="find-story-title">{tr(lang, 'THE STORY', 'DIE GESCHICHTE', 'L’HISTOIRE', 'LA HISTORIA')}</h2>{item.story.map((paragraph,index) => <p key={index}>{paragraph[lang]}</p>)}</section>}
    {['annorlunda-artwork', 'les-enfants-sauvages-artwork'].includes(item.id) ? <section className="find-story" aria-label="Wilfrid Moulin"><WilfridMoulinProfile lang={lang}/></section> : null}
    <section className="find-provenance" aria-labelledby="find-source-title"><h2 id="find-source-title">{tr(lang, 'SOURCE & CREDITS', 'HERKUNFT & CREDITS', 'SOURCE ET CRÉDITS', 'FUENTE Y CRÉDITOS')}</h2><p>{item.credit[lang]}</p><p>{item.provenance[lang]}</p><ul>{item.links.map(link => <li key={link.href}><a className="textlink" href={link.href.startsWith('/') ? languageHref(link.href, lang) : link.href} target={link.href.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer">{link.label[lang]} ↗</a></li>)}</ul></section>
    {!!related.length && <section className="find-related"><h2>{tr(lang, 'MORE FINDS', 'WEITERE FUNDSTÜCKE', 'AUTRES OBJETS', 'MÁS HALLAZGOS')}</h2><ul>{related.map(entry => <li key={entry.id}><a className="textlink" href={languageHref(archiveFindPath(entry),lang)}>{entry.title} →</a></li>)}</ul></section>}
  </main></>;
}
