'use client';
import {useState, type FormEvent} from 'react';
import {tr, type Language} from '../lib/language';

export default function Newsletter({lang, enabled}: {lang: Language; enabled: boolean}) {
  const [state, setState] = useState<'idle' | 'pending' | 'sent' | 'error'>('idle');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setState('pending');
    try {
      const response = await fetch('/api/newsletter', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: values.get('email'), consent: values.get('consent') === 'on', website: values.get('website'), lang})});
      if (!response.ok) throw new Error('Subscription request failed');
      setState('sent'); form.reset();
    } catch { setState('error'); }
  }
  return <section className="section newsletter" id="newsletter" aria-labelledby="newsletter-title">
    <div className="section-head"><span className="index">SABOTAGE QCQC?</span><h2 id="newsletter-title">STAY CONNECTED</h2></div>
    <p>{tr(lang, 'New music. Limited editions. Stories from the archive. Get the next chapter by email.', 'Neue Musik. Limitierte Editionen. Geschichten aus dem Archiv. Das nächste Kapitel per E-Mail.', 'Nouvelle musique. Éditions limitées. Histoires des archives. Le prochain chapitre par e-mail.', 'Nueva música. Ediciones limitadas. Historias del archivo. El próximo capítulo por correo.')}</p>
    {enabled ? <form onSubmit={submit} className="newsletter-form">
      <label htmlFor="newsletter-email">{tr(lang, 'Email address', 'E-Mail-Adresse', 'Adresse e-mail', 'Correo electrónico')}</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={state === 'pending'}/>
      <div className="form-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <label className="newsletter-consent"><input type="checkbox" name="consent" required disabled={state === 'pending'}/><span>{tr(lang,
        'I would like to receive SABOTAGE QCQC? news by email. My address is used for this newsletter via Brevo. I can unsubscribe using the link in every email.',
        'Ich möchte Neuigkeiten von SABOTAGE QCQC? per E-Mail erhalten. Meine Adresse wird dafür über Brevo verarbeitet. Abmelden kann ich mich über den Link in jeder E-Mail.',
        'Je souhaite recevoir les actualités de SABOTAGE QCQC? par e-mail. Mon adresse est traitée via Brevo pour cette newsletter. Je peux me désinscrire par le lien dans chaque e-mail.',
        'Deseo recibir noticias de SABOTAGE QCQC? por correo. Mi dirección se procesa mediante Brevo para este boletín. Puedo darme de baja con el enlace de cada correo.')}</span></label>
      <button type="submit" className="btn primary" disabled={state === 'pending'}>{state === 'pending' ? '…' : tr(lang, 'KEEP ME UPDATED', 'AUF DEM LAUFENDEN BLEIBEN', 'RECEVOIR LES ACTUALITÉS', 'RECIBIR NOVEDADES')}</button>
      <p className="form-note">{tr(lang, 'Please confirm your registration through the email we send you. No automatic audio playback or listening data is linked to your subscription.', 'Bitte bestätige deine Anmeldung über die E-Mail, die du anschließend erhältst. Deine Anmeldung wird nicht mit deinem Hörverhalten verknüpft.', 'Veuillez confirmer votre inscription par e-mail. Elle n’est pas liée à vos écoutes.', 'Confirma tu registro por correo. No se vincula con tu actividad de escucha.')}</p>
      <p role="status" aria-live="polite">{state === 'sent' ? tr(lang, 'Please check your inbox for the confirmation email. If you have already subscribed, no further action is needed.', 'Bitte prüfe dein Postfach auf die Bestätigungs-E-Mail. Falls du schon angemeldet bist, musst du nichts weiter tun.', 'Vérifiez votre boîte mail pour confirmer. Si vous êtes déjà inscrit, aucune action supplémentaire n’est nécessaire.', 'Revisa tu correo para confirmar. Si ya estás suscrito, no necesitas hacer nada más.') : state === 'error' ? tr(lang, 'Your request could not be completed. Please try again later or contact us.', 'Deine Anfrage konnte nicht abgeschlossen werden. Bitte versuche es später erneut oder kontaktiere uns.', 'Votre demande n’a pas abouti. Réessayez plus tard ou contactez-nous.', 'No se pudo completar la solicitud. Inténtalo más tarde o contáctanos.') : ''}</p>
    </form> : <p>{tr(lang, 'The mailing list is being prepared. Until then, you can contact us directly.', 'Die Mailingliste wird vorbereitet. Bis dahin erreichst du uns direkt per E-Mail.', 'La newsletter est en préparation. En attendant, contactez-nous directement.', 'El boletín está en preparación. Mientras tanto, puedes contactarnos directamente.')} <a className="textlink" href="mailto:contact@sabocon.com?subject=SABOTAGE%20News">contact@sabocon.com ↗</a></p>}
  </section>;
}
