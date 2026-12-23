import SiteHeader from '../../components/SiteHeader';
import {languageHref, readLanguage, tr} from '../../lib/language';
export const metadata = {title: 'STAY CONNECTED · SABOTAGE QCQC?', robots: {index: false, follow: false}};
export default async function NewsletterThanks({searchParams}: {searchParams: Promise<{lang?: string}>}) {
  const lang = readLanguage((await searchParams).lang);
  return <><SiteHeader lang={lang} path="/newsletter"/><main className="site-content manifesto detail-page" lang={lang}><header className="manifesto-header"><h1>STAY CONNECTED</h1></header><div className="manifesto-prose"><p>{tr(lang, 'Thank you for your interest in SABOTAGE QCQC?. New music, limited editions and archive stories are on their way.', 'Danke für dein Interesse an SABOTAGE QCQC?. Neue Musik, limitierte Editionen und Geschichten aus dem Archiv warten auf dich.', 'Merci de votre intérêt pour SABOTAGE QCQC?. Nouvelle musique, éditions limitées et histoires des archives vous attendent.', 'Gracias por tu interés en SABOTAGE QCQC?. Te esperan nueva música, ediciones limitadas e historias del archivo.')}</p><a className="btn primary" href={languageHref('/#listen', lang)}>{tr(lang, 'START LISTENING', 'JETZT ANHÖREN', 'ÉCOUTER', 'ESCUCHAR AHORA')} →</a></div></main></>;
}
