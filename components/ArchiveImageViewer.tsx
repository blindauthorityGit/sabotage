'use client';

import {useEffect, useRef, useState} from 'react';
import type {ArchiveFind} from '../lib/archive-finds';
import {tr, type Language} from '../lib/language';

export default function ArchiveImageViewer({item, lang}: {item: ArchiveFind; lang: Language}) {
  const [selected, setSelected] = useState(item.spots[0].id);
  const [zoom, setZoom] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const spot = item.spots.find(entry => entry.id === selected) ?? item.spots[0];
  useEffect(() => { setSelected(item.spots[0].id); setZoom(1); }, [item]);
  function select(id: string) {
    setSelected(id);
    if (window.matchMedia('(max-width: 760px)').matches) detail.current?.scrollIntoView({block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function open() {
    setZoom(1);
    dialog.current?.showModal();
    closeButton.current?.focus();
  }
  return <div className="find-viewer">
    <div>
      <p className="find-viewer-hint">{tr(lang, 'Choose a numbered detail to take a closer look.', 'Wähle eine nummerierte Stelle, um genauer hinzusehen.', 'Choisissez un détail numéroté pour l’examiner.', 'Elige un detalle numerado para observarlo de cerca.')}</p>
      <div className="find-image-stage">
        <img src={item.image} alt={item.alt[lang]} width={item.width} height={item.height}/>
        {item.spots.map((entry, index) => <button type="button" className="find-marker" key={entry.id}
          style={{left: entry.x + '%', top: entry.y + '%'}} aria-pressed={selected === entry.id} aria-controls="find-selected-detail"
          aria-label={`${index + 1} · ${entry.label[lang]}`} onClick={() => select(entry.id)}>{index + 1}</button>)}
      </div>
      {item.caption && <p className="find-caption">{item.caption}</p>}
      <div className="find-image-actions"><button className="btn primary" type="button" onClick={open} aria-haspopup="dialog">{tr(lang, 'ENLARGE IMAGE', 'BILD VERGRÖSSERN', 'AGRANDIR L’IMAGE', 'AMPLIAR IMAGEN')} ↗</button>
        <a className="textlink" href={item.image} target="_blank" rel="noopener noreferrer">{tr(lang, 'Open image file', 'Bilddatei öffnen', 'Ouvrir l’image', 'Abrir imagen')} ↗</a></div>
    </div>
    <div className="find-detail-panel" ref={detail}>
      <div className="find-detail-tabs" role="group" aria-label={tr(lang, 'Image details', 'Bilddetails', 'Détails de l’image', 'Detalles de la imagen')}>
        {item.spots.map((entry, index) => <button type="button" key={entry.id} aria-pressed={selected === entry.id} aria-controls="find-selected-detail" onClick={() => select(entry.id)}>{index + 1} · {entry.label[lang]}</button>)}
      </div>
      <section id="find-selected-detail" className="find-selected-detail" aria-live="polite" aria-atomic="true" aria-labelledby="find-detail-title">
        <h2 id="find-detail-title">{spot.label[lang]}</h2>
        <div className="find-crop" style={{aspectRatio: `${spot.crop.width * item.width} / ${spot.crop.height * item.height}`}}>
          <img src={item.image} alt="" style={{width: `${10000 / spot.crop.width}%`, left: `${-100 * spot.crop.x / spot.crop.width}%`, top: `${-100 * spot.crop.y / spot.crop.height}%`}}/>
        </div>
        <p>{spot.copy[lang]}</p>
      </section>
    </div>
    <dialog className="find-lightbox" ref={dialog} aria-labelledby="find-lightbox-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="find-lightbox-bar"><h2 id="find-lightbox-title">{item.title}</h2><button ref={closeButton} type="button" onClick={() => dialog.current?.close()}>{tr(lang, 'Close', 'Schließen', 'Fermer', 'Cerrar')} ×</button></div>
      <div className="find-zoom" role="group" aria-label={tr(lang, 'Image zoom', 'Bildzoom', 'Zoom de l’image', 'Zoom de imagen')}>
        <button type="button" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .5))} aria-label={tr(lang, 'Zoom out', 'Verkleinern', 'Dézoomer', 'Alejar')}>−</button>
        <span>{Math.round(zoom * 100)} %</span>
        <button type="button" disabled={zoom >= 3} onClick={() => setZoom(value => Math.min(3, value + .5))} aria-label={tr(lang, 'Zoom in', 'Vergrößern', 'Zoomer', 'Acercar')}>+</button>
        <button type="button" onClick={() => setZoom(1)}>100 %</button>
      </div>
      <div className="find-lightbox-scroll" tabIndex={0} role="region" aria-label={tr(lang, 'Enlarged image; scroll to explore.', 'Vergrößertes Bild; zum Erkunden scrollen.', 'Image agrandie ; faites défiler pour l’explorer.', 'Imagen ampliada; desplázate para explorar.')}>
        <img src={item.image} alt={item.alt[lang]} style={{width: `${zoom * 100}%`}}/>
      </div>
      <p className="find-lightbox-credit">{item.credit[lang]}</p>
    </dialog>
  </div>;
}
