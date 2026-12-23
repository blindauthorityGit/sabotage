import SiteHeader from '../../components/SiteHeader';
import KosmosMap from '../../components/KosmosMap';
import {readLanguage, tr} from '../../lib/language';
import {pageMetadata, type SearchProps} from '../../lib/seo';
export async function generateMetadata({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return pageMetadata({path: '/kosmos', lang, title: 'KOSMOS · SABOTAGE QCQC?', description: tr(lang,
    'Explore the music, artists, places and ideas connected to SABOTAGE QCQC?. An interactive map with documented connections.',
    'Entdecke Musik, Künstler, Orte und Ideen rund um SABOTAGE QCQC?. Eine interaktive Karte mit dokumentierten Verbindungen.',
    'Explorez la musique, les artistes, les lieux et les idées liés à SABOTAGE QCQC? dans une carte interactive documentée.',
    'Explora la música, los artistas, los lugares y las ideas de SABOTAGE QCQC? en un mapa interactivo documentado.')});
}
export default async function Kosmos({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return <><SiteHeader lang={lang} path="/kosmos"/><main className="site-content kosmos-page" lang={lang}>
    <header className="kosmos-header"><p className="eyebrow red">SABOTAGE QCQC?</p><h1>KOSMOS</h1><p>{tr(lang,
      'Follow the connections. From a track to its remixers, from a studio to an idea. Choose a point and discover the story behind it.',
      'Folge den Verbindungen. Vom Track zu seinen Remixern, vom Studio zu einer Idee. Wähle einen Punkt und entdecke die Geschichte dahinter.',
      'Suivez les connexions. D’un titre à ses remixeurs, d’un studio à une idée. Choisissez un point et découvrez son histoire.',
      'Sigue las conexiones. De un tema a sus remezcladores, de un estudio a una idea. Elige un punto y descubre su historia.')}</p></header>
    <KosmosMap lang={lang}/>
  </main></>;
}
