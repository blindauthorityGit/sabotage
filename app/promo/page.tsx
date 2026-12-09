import SiteHeader from '../../components/SiteHeader';
import {languageHref, readLanguage, tr} from '../../lib/language';
import {promoAuthorized, promoConfigured} from '../../lib/promo-auth';
import {login, logout} from './actions';

export const dynamic = 'force-dynamic';
export const metadata = {title: 'PROMO · SABOTAGE QCQC?', robots: {index: false, follow: false}};
export default async function Promo({searchParams}: {searchParams: Promise<{lang?: string; error?: string}>}) {
  const params = await searchParams;
  const lang = readLanguage(params.lang);
  const authorized = await promoAuthorized();
  return <><SiteHeader lang={lang} path="/promo"/><main className="site-content manifesto detail-page" lang={lang}>
    <header className="manifesto-header"><p className="eyebrow">PRESS · RADIO · DJs</p><h1>PROMO DOWNLOADS</h1></header>
    <div className="manifesto-prose">
      <p>{tr(lang, 'Professional promo material for press, radio stations and DJs. Authorized recipients can download the supplied WAV masters here.',
        'Professionelles Promo-Material für Presse, Radiostationen und DJs. Berechtigte Empfänger können hier die bereitgestellten WAV-Master herunterladen.',
        'Matériel promotionnel professionnel pour la presse, les radios et les DJs. Les destinataires autorisés peuvent télécharger les masters WAV fournis ici.',
        'Material promocional profesional para prensa, emisoras y DJs. Los destinatarios autorizados pueden descargar aquí los másteres WAV facilitados.')}</p>
      {authorized ? <><h2>{tr(lang, 'PROMO ACCESS', 'PROMO-ZUGANG', 'ACCÈS PROMO', 'ACCESO PROMO')}</h2>
        <p>{tr(lang, 'No promo files have been released for download yet.', 'Es wurden noch keine Promo-Dateien zum Download freigegeben.', 'Aucun fichier promo n’est encore disponible.', 'Aún no hay archivos promocionales disponibles.')}</p>
        <form action={logout}><button className="btn ghost" type="submit">{tr(lang, 'SIGN OUT', 'ABMELDEN', 'DÉCONNEXION', 'CERRAR SESIÓN')}</button></form></>
      : promoConfigured() ? <form action={login} className="promo-login">
        <input type="hidden" name="lang" value={lang}/>
        <label htmlFor="promo-password">{tr(lang, 'Promo password', 'Promo-Passwort', 'Mot de passe promo', 'Contraseña promo')}</label>
        <input id="promo-password" type="password" name="password" autoComplete="current-password" required maxLength={512}/>
        {params.error && <p role="alert">{params.error === 'retry'
          ? tr(lang, 'Please try again in 15 minutes.', 'Bitte in 15 Minuten erneut versuchen.', 'Veuillez réessayer dans 15 minutes.', 'Vuelve a intentarlo en 15 minutos.')
          : tr(lang, 'Access could not be verified.', 'Der Zugang konnte nicht bestätigt werden.', 'Accès non confirmé.', 'No se pudo verificar el acceso.')}</p>}
        <button className="btn primary" type="submit">{tr(lang, 'ENTER', 'ANMELDEN', 'ENTRER', 'ENTRAR')}</button>
      </form> : <p>{tr(lang, 'Promo access is being prepared.', 'Der Promo-Zugang wird vorbereitet.', 'L’accès promo est en préparation.', 'El acceso promocional está en preparación.')}</p>}
      <p><a className="textlink" href="mailto:contact@sabocon.com?subject=Request%20Promo%20Access">{tr(lang, 'REQUEST PROMO ACCESS', 'PROMO-ZUGANG ANFRAGEN', 'DEMANDER UN ACCÈS PROMO', 'SOLICITAR ACCESO PROMO')} →</a></p>
      <section><h2>{tr(lang, 'PUBLIC LISTENING', 'ÖFFENTLICH ANHÖREN', 'ÉCOUTE PUBLIQUE', 'ESCUCHA PÚBLICA')}</h2>
        <p>{tr(lang, 'Streaming and retail downloads are available on the release pages. They are separate from professional promo delivery.', 'Streaming und reguläre Kauf-Downloads findest du auf den Release-Seiten. Sie sind vom professionellen Promo-Versand getrennt.', 'Le streaming et les achats sont disponibles sur les pages des sorties, séparément des téléchargements promo professionnels.', 'El streaming y las compras están en las páginas de los lanzamientos, separados de las descargas promocionales profesionales.')}</p>
        <a className="textlink" href={languageHref('/#releases', lang)}>RELEASES →</a>
      </section>
    </div></main></>;
}
