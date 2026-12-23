'use client';

import {useRef, useState} from 'react';
import selection from '../lib/listening-selection.json';
import {languageHref, tr, type Language} from '../lib/language';

export default function ListeningRoom({lang, release}: {lang: Language; release?: string}) {
  const tracks = release ? selection.filter(track => track.slug === release) : selection;
  const audio = useRef<HTMLAudioElement>(null);
  const [selected, setSelected] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  if (!tracks.length) return null;
  const current = tracks[selected];
  function toggle(index: number) {
    const player = audio.current;
    if (!player) return;
    if (selected === index && !player.paused) { player.pause(); return; }
    setStarted(true);
    setSelected(index);
    setError(false);
    if (player.src !== tracks[index].previewUrl) player.src = tracks[index].previewUrl;
    void player.play().catch(() => { setError(true); setPlaying(false); });
  }
  return <section className={release ? 'listening-room listening-room-inline' : 'section listening-room'} id={release ? undefined : 'listen'} aria-label={tr(lang, 'Listen to SABOTAGE', 'SABOTAGE anhören', 'Écouter SABOTAGE', 'Escuchar SABOTAGE')}>
    {!release && <div className="section-head"><span className="index">SABOTAGE QCQC?</span><h2>{tr(lang, 'START LISTENING', 'JETZT ANHÖREN', 'ÉCOUTER', 'ESCUCHAR AHORA')}</h2></div>}
    <p>{tr(lang, 'Official Apple Music previews. Playback starts only when you press play.', 'Offizielle Apple-Music-Hörproben. Die Wiedergabe startet erst mit deinem Klick.', 'Extraits officiels Apple Music. La lecture commence uniquement sur votre demande.', 'Fragmentos oficiales de Apple Music. La reproducción comienza solo al pulsar reproducir.')}</p>
    <div className="listening-tracks">{tracks.map((track, index) => <div className="listening-track" key={track.slug}>
      <img src={track.coverUrl} width={90} height={90} alt="" loading="lazy"/>
      <div><h3>{track.title}</h3><a href={languageHref('/releases/' + track.slug, lang)}>{tr(lang, 'Release & full tracks', 'Release & ganze Tracks', 'Sortie et titres complets', 'Lanzamiento y temas completos')} →</a></div>
      <button type="button" className="btn ghost" aria-label={`${selected === index && playing ? tr(lang, 'Pause', 'Pause', 'Pause', 'Pausa') : tr(lang, 'Play preview', 'Hörprobe abspielen', 'Écouter l’extrait', 'Reproducir fragmento')} · ${track.title}`} aria-pressed={selected === index && playing} onClick={() => toggle(index)}>{selected === index && playing ? 'Ⅱ' : '▶'}</button>
    </div>)}</div>
    <audio ref={audio} controls={started} style={started ? undefined : {display: 'none'}} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)} aria-label={current.title}/>
    <p className="listening-source"><a href={current.listenUrl} target="_blank" rel="noopener noreferrer">{current.title} · Apple Music ↗</a></p>
    {!release && <p className="rework-listening-link"><a className="textlink" href={languageHref('/rework', lang)}>ORIGINAL ↔ REWORK · AVAILABLE SOON →</a></p>}
    {error && <p role="alert">{tr(lang, 'This preview is currently unavailable. You can listen via the release links.', 'Diese Hörprobe ist gerade nicht verfügbar. Nutze bitte die Links zum Release.', 'Cet extrait est indisponible. Utilisez les liens de la sortie.', 'Este fragmento no está disponible. Utiliza los enlaces del lanzamiento.')}</p>}
  </section>;
}
