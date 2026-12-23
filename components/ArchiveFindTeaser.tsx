import {archiveFindPath, featuredArchiveFind} from '../lib/archive-finds';
import {languageHref, tr, type Language} from '../lib/language';
export default function ArchiveFindTeaser({lang}: {lang: Language}) {
  const item = featuredArchiveFind;
  return <article className="archive-find-teaser">
    <a className="archive-find-teaser-image" href={languageHref(archiveFindPath(item), lang)} aria-label={item.title}><img src={item.image} alt={item.alt[lang]} width={item.width} height={item.height} loading="lazy"/></a>
    <div><p className="eyebrow">{tr(lang, 'IN FOCUS · ARCHIVE FIND', 'IM FOKUS · FUNDSTÜCK', 'À LA UNE · OBJET D’ARCHIVE', 'EN FOCO · HALLAZGO DEL ARCHIVO')} {item.number}</p><h3>{item.title}</h3><p>{item.intro[lang]}</p>
      <p><a className="textlink" href={languageHref(archiveFindPath(item), lang)}>{tr(lang, 'Explore the details', 'Details entdecken', 'Explorer les détails', 'Explorar los detalles')} →</a></p>
      <a className="textlink" href={languageHref('/archive/finds', lang)}>{tr(lang, 'All archive finds', 'Alle Fundstücke', 'Tous les objets d’archive', 'Todos los hallazgos')} →</a>
    </div>
  </article>;
}
