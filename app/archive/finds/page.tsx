import SiteHeader from '../../../components/SiteHeader';
import {archiveFindPath, archiveFinds} from '../../../lib/archive-finds';
import {languageHref, readLanguage, tr} from '../../../lib/language';
import {pageMetadata, type SearchProps} from '../../../lib/seo';
export async function generateMetadata({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return pageMetadata({path: '/archive/finds', lang, title: 'ARCHIVE FINDS · SABOTAGE QCQC?', description: tr(lang,
    'Tour shirts, promotional documents and original artwork from the SABOTAGE archive. Explore their details and stories.',
    'Tour-Shirts, Promo-Dokumente und Original-Artwork aus dem SABOTAGE-Archiv. Entdecke die Details und Geschichten dahinter.',
    'T-shirts de tournée, documents promotionnels et pochettes des archives de SABOTAGE. Découvrez leurs détails et leurs histoires.',
    'Camisetas de gira, documentos promocionales y portadas del archivo de SABOTAGE. Descubre sus detalles e historias.')});
}
export default async function ArchiveFinds({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return <><SiteHeader lang={lang} path="/archive/finds"/><main className="site-content finds-page" lang={lang}>
    <header className="finds-header"><a className="textlink" href={languageHref('/#archive', lang)}>← ARCHIVE</a><p className="eyebrow red">SABOTAGE QCQC?</p><h1>ARCHIVE FINDS</h1><p>{tr(lang,
      'Objects that tell a story. A tour shirt, a release sheet, a photograph: explore selected finds from the band archive, with marked details and the context behind them.',
      'Fundstücke, die Geschichten erzählen. Ein Tour-Shirt, ein Infoblatt, ein Foto: Entdecke ausgewählte Objekte aus dem Bandarchiv mit markierten Details und ihrem Hintergrund.',
      'Des objets qui racontent une histoire. Un t-shirt de tournée, une fiche, une photo : découvrez des trouvailles des archives du groupe, leurs détails et leur contexte.',
      'Objetos que cuentan historias. Una camiseta de gira, una ficha, una foto: descubre hallazgos del archivo de la banda, sus detalles y su contexto.')}</p></header>
    <div className="finds-grid">{archiveFinds.map(item => <article className="find-card" key={item.id}>
      <a className="find-card-image" href={languageHref(archiveFindPath(item), lang)} aria-label={item.title}><img src={item.thumbnail ?? item.image} alt={item.alt[lang]} width={item.width} height={item.height} loading="lazy"/></a>
      <div className="find-card-copy">{item.caption && <p className="find-caption">{item.caption}</p>}<p className="eyebrow">{item.number} · {item.kind[lang]}</p><h2><a href={languageHref(archiveFindPath(item), lang)}>{item.title}</a></h2><p className="find-date">{item.date[lang]}</p><p>{item.intro[lang]}</p><a className="textlink" href={languageHref(archiveFindPath(item), lang)}>{tr(lang, 'Explore the find', 'Fundstück entdecken', 'Découvrir l’objet', 'Explorar el hallazgo')} →</a></div>
    </article>)}</div>
  </main></>;
}
