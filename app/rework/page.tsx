import SiteHeader from '../../components/SiteHeader';
import {languageHref, readLanguage, tr} from '../../lib/language';
import {pageMetadata, type SearchProps} from '../../lib/seo';

const comparisons = [
  {title: 'EN ORDRE', original: 'TUMULTE · 1993', slug: 'tumulte', image: '/assets/tumulte.png'},
  {title: 'EWIGKEIT', original: 'TUMULTE · 1993', slug: 'tumulte', image: '/assets/tumulte.png'},
  {title: 'SOUVENIR', original: 'LES ENFANTS SAUVAGES · 1995', slug: 'les-enfants-sauvages', image: '/assets/les-enfants-sauvages.png'},
];
export async function generateMetadata({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return pageMetadata({path: '/rework', lang, title: 'ORIGINAL ↔ REWORK · SABOTAGE QCQC?', description: tr(lang,
    'EN ORDRE, EWIGKEIT and SOUVENIR: original and rework comparisons, planned for the vinyl release in January 2027. Available soon.',
    'EN ORDRE, EWIGKEIT und SOUVENIR: Original und Rework im Vergleich, geplant zum Vinyl-Release im Januar 2027. Available soon.',
    'EN ORDRE, EWIGKEIT et SOUVENIR : comparaison des originaux et des nouvelles versions, prévue pour la sortie vinyle en janvier 2027. Available soon.',
    'EN ORDRE, EWIGKEIT y SOUVENIR: comparación entre originales y nuevas versiones, prevista para el lanzamiento en vinilo en enero de 2027. Available soon.')});
}
export default async function Rework({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return <><SiteHeader lang={lang} path="/rework"/><main className="site-content rework-page" lang={lang}>
    <header className="rework-header"><p className="eyebrow red">SABOTAGE QCQC?</p><h1>ORIGINAL <span className="red">↔</span> REWORK</h1>
      <p className="rework-status">AVAILABLE SOON</p>
      <p>{tr(lang, 'The same track. A different time. Discover how EN ORDRE, EWIGKEIT and SOUVENIR have changed.',
        'Derselbe Titel. Eine andere Zeit. Entdecke, wie sich EN ORDRE, EWIGKEIT und SOUVENIR verändert haben.',
        'Le même titre. Une autre époque. Découvrez comment EN ORDRE, EWIGKEIT et SOUVENIR ont évolué.',
        'El mismo tema. Otro momento. Descubre cómo han cambiado EN ORDRE, EWIGKEIT y SOUVENIR.')}</p>
      <p>{tr(lang, 'The listening comparisons are planned for the vinyl release in January 2027, when the new versions become available. Until then, discover the original releases.',
        'Die Hörvergleiche sind zum Vinyl-Release im Januar 2027 geplant, wenn die neuen Fassungen verfügbar sind. Bis dahin kannst du die Originalveröffentlichungen entdecken.',
        'Les comparaisons audio sont prévues pour la sortie vinyle en janvier 2027, lorsque les nouvelles versions seront disponibles. En attendant, découvrez les sorties originales.',
        'Las comparaciones de audio están previstas para el lanzamiento en vinilo en enero de 2027, cuando estén disponibles las nuevas versiones. Mientras tanto, descubre los lanzamientos originales.')}</p>
    </header>
    <div className="rework-grid">{comparisons.map(item => <article className="rework-card" key={item.title}>
      <img src={item.image} alt={item.original} width={280} height={280}/>
      <h2>{item.title}</h2><p className="eyebrow">ORIGINAL · {item.original}</p>
      <p className="rework-direction" aria-hidden="true">↔</p><p className="eyebrow">REWORK · AVAILABLE SOON</p>
      <a className="textlink" href={languageHref('/releases/' + item.slug, lang)}>{tr(lang, 'Discover the original', 'Original entdecken', 'Découvrir l’original', 'Descubrir el original')} →</a>
    </article>)}</div>
    <div className="actions"><a className="btn primary" href={languageHref('/#releases', lang)}>{tr(lang, 'THE VINYL EDITIONS', 'ZU DEN VINYL-EDITIONEN', 'LES ÉDITIONS VINYLE', 'LAS EDICIONES EN VINILO')} →</a><a className="btn ghost" href={languageHref('/#listen', lang)}>{tr(lang, 'LISTEN NOW', 'JETZT ANHÖREN', 'ÉCOUTER', 'ESCUCHAR AHORA')} →</a></div>
  </main></>;
}
