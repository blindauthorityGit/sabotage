# SABOTAGE QCQC? — Next.js + Sanity

## Was bereits funktioniert
- Responsives Frontend in der bestehenden SABOTAGE-CI: `#E02040`, `#2E3130`, `#0C0906`, Weiß.
- Originale hochgeladene Bildassets für Wortmarke und Emblem, keine generative Nachzeichnung.
- Sanity-Schemas für Releases, Editionen, Tracks, Labels, Archiv, News, Medien und Homepage.
- Releases werden nach Kategorie, Datum und optionaler Sortierung auf der Website angezeigt. Ein neuer Release braucht keine manuelle Referenz in der Homepage-Liste.
- Die Homepage-Abschnitte können in Sanity sortiert, ein-/ausgeblendet und mit Texten und Links gepflegt werden.
- DE/EN-Felder und Umschalter; keine erfundenen Streaming-Links oder Re-Release-Daten.
- Ohne Sanity-Konfiguration erscheint ein ausdrücklich provisorischer Fallback-Inhalt.

## Lokal starten
1. Node.js 20+ installieren.
2. `npm install`
3. `.env.example` nach `.env.local` kopieren. Die Projekt-ID und das Dataset sind bereits eingetragen.
4. `npm run dev` und `http://localhost:3000` öffnen.
5. Studio unter derselben Adresse mit `/studio` öffnen. Wenn Port 3000 belegt ist, nimmt Next.js zum Beispiel Port 3001.

## Sanity einrichten
1. Das Projekt `cvif55we` und Dataset `production` sind in `.env.example` und `sanity.cli.ts` eingetragen.
2. Das Dataset muss öffentlich lesbar sein, weil die Website veröffentlichte Inhalte ohne API-Token abruft. Im Studio anmelden und bei Bedarf die lokale CORS-Origin mit Credentials erlauben.
3. Einmalig `npx sanity login` ausführen und danach `npm run seed:sanity`. Das legt die bisherigen Releases, Labels, Homepage-Texte, Links und Website-Einstellungen an. Bereits vorhandene Einträge werden vom Seed-Skript nicht überschrieben.
4. Neue Releases unter **Releases** anlegen, veröffentlichen und **Auf Website anzeigen** aktivieren. Für das Highlight zusätzlich **Als aktuellen Highlight-Release verwenden** aktivieren.
5. Die Homepage zeigt freigegebene Releases automatisch im passenden Release-Grid. Nur ein festes Release-Feature muss bei Bedarf explizit ausgewählt werden.

## Stand / noch offen
- Detailseiten pro Release, Preview-Modus und geplante automatische Veröffentlichung sind noch nicht umgesetzt.
- Keine automatische Zeitsteuerung für geplante Releases, keine Live-Preview und kein Auth-geschütztes Draft-Preview. Diese Funktionen sind für die nächste Ausbaustufe vorgesehen.
- Weitere Detailseiten und vollständige SEO-/Rechtsseiten fehlen noch.
- Verlinkte Shop-Startseite ist **kein** bestätigter Preorder-Link.
- CMS-Referenzen sind bewusst unabhängig vom Website-Layout. Releases und Editionen können später mehrfach verwendet werden.
- Original-Wordmark-Asset stammt aus dem vorherigen Prototyp; endgültige Logo-Freigabe vor Go-live prüfen.

## Nächster Schritt
Echte Cover und geprüfte Release-Daten im Studio ergänzen. Für Deployments die Produktionsdomain als CORS-Origin eintragen.


## V0.3 — bestätigte Links und Inhalte (10.11.2026)
- SoundCloud: https://soundcloud.com/marc-w-904754736
- Presse: contact@sabocon.com
- EMMO.BIZ: https://www.emmobizrecords.de
- SABOTAGE WEAR (Coming Soon): https://sabotage-wear.myspreadshop.de
- THE FLOOD Single: Apple Music https://music.apple.com/de/album/the-flood-without-bottom-no-top-single/6817367441
- THE FLOOD Smartlink: https://distrokid.com/hyperfollow/sabotageqcqc/the-flood-without-bottom-no-top
- NUDE nicht im Demo-/Fallback-Katalog und nicht als Artist-Vorauswahl.
- Neues CMS-Dokument `recordLabel` mit optionaler bestätigter Website; EMMO.BIZ verlinkt. SUB CULTURE RECORDS bleibt als Labelname ohne Link, bis eine eindeutig zugehörige URL vorliegt (nicht mit `Subkultur Records` verwechseln).
- Impressum unter `/impressum` mit SABOCON-Daten als vorläufiger Entwurf. Anbieterstellung und Rechtsangaben vor Veröffentlichung prüfen. Datenschutzseite muss vor Go-live erstellt und eingebunden werden.
- Hinweis: Bei bestehendem Sanity-Projekt überschreiben Fallback-Daten keine CMS-Dokumente. Diese Links müssen in den entsprechenden CMS-Dokumenten eingepflegt werden.

### Listening, promo and newsletter setup

The homepage listening selection uses official Apple Music previews from
`lib/listening-selection.json`. No audio is fetched until a visitor presses Play.
THE FLOOD is the first selection. Full releases remain available via their platform links.
The preview URLs are provider-owned; if a preview expires, refresh it through the Apple
lookup API and keep the full-track fallback link.

Promo downloads require `PROMO_PASSWORD` (at least 20 characters), a **private** Vercel
Blob store, and the server-only `PROMO_PACKAGES_JSON` catalogue. Never place WAVs or
package manifests in `public/`, Sanity public assets, or Git. The cookie is scoped to
`/promo`, including `/promo/download/[id]`; every download verifies it before fetching
an allowlisted private blob. Password changes invalidate existing sessions. Responses
are attachments with `private, no-store` and `noindex` headers.

To prepare an approved release: copy `scripts/promo-package.example.json` outside the
repository, replace the example date/credits and point it at the approved WAV masters,
artwork and release-sheet PDF. Do not copy the example date without checking it.
Run `node --env-file=.env.local scripts/upload-promo.mjs /path/package.json /path/result.json`.
The script reads WAV sample rate, bit depth, duration and size, uploads individual files
to the private store, and creates/uploads one complete ZIP. Review the result, merge it
with existing packages, and set it as `PROMO_PACKAGES_JSON` locally and in Vercel.
The upload uses unique paths. If an upload is interrupted, review/remove orphaned blobs
before retrying. No upload or publication is automatic when the catalogue is empty.
Use a strong randomly generated shared password. Configure durable rate limits on the
login and newsletter endpoints in the deployment firewall before enabling them widely;
the application limiter is per instance and cannot coordinate serverless instances.

The newsletter uses Brevo's double-opt-in endpoint, never direct list insertion.
Set `BREVO_API_KEY`, `BREVO_LIST_ID` and `BREVO_DOI_TEMPLATE_ID` for the verified SABOTAGE
sender. The DOI template must include Brevo's confirmation link, identify the sender
and link to the applicable privacy information. Campaigns must include the provider's
unsubscribe link. Keep pixel/click tracking disabled in the Brevo account; the API
explicitly declines tracking consent. Validate the final privacy text and processing
agreement against the real account before enabling signups. Until all three variables
are configured, visitors see an honest preparation notice and the contact address;
no addresses are collected. Confirmation redirects to `/newsletter` in the user's
language. Test the complete email confirmation/unsubscribe flow with an owned address
before launch. Do not test by sending emails to real fans without their request.
