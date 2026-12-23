'use client';

import {useEffect, useRef, useState} from 'react';
import {kosmosEdges, kosmosKinds, kosmosNodes, type KosmosKind} from '../lib/kosmos';
import {languageHref, tr, type Language} from '../lib/language';

export default function KosmosMap({lang}: {lang: Language}) {
  const [selectedId, setSelectedId] = useState('sabotage');
  const [filter, setFilter] = useState<KosmosKind | 'all'>('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'map' | 'list'>('map');
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(.85);
  const canvas = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const revealDetail = useRef(false);
  const manualZoom = useRef(false);
  const selected = kosmosNodes.find(node => node.id === selectedId) ?? kosmosNodes[0];
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(lang);
  const matches = kosmosNodes.filter(node => node.kind !== 'band' && (filter === 'all' || node.kind === filter)
    && (!query.trim() || normalize(node.title + ' ' + node.copy[lang]).includes(normalize(query.trim()))));
  const visible = new Set(['sabotage', ...matches.map(node => node.id)]);
  const connections = kosmosEdges.filter(edge => edge.from === selected.id || edge.to === selected.id);
  const detailConnections = selected.id === 'sabotage'
    ? connections.filter(edge => ['gone', 'pankow', 'iron-heel', 'opera-village'].includes(edge.to))
    : connections;
  const connected = new Set(connections.map(edge => edge.from === selected.id ? edge.to : edge.from));
  const category = (kind: string) => kosmosKinds.find(entry => entry.id === kind)?.label[lang] ?? 'SABOTAGE QCQC?';

  useEffect(() => {
    function syncHash() {
      const id = window.location.hash.slice(1);
      revealDetail.current = id !== 'sabotage' && kosmosNodes.some(node => node.id === id);
      setExpanded(id !== 'sabotage' && kosmosNodes.some(node => node.id === id));
      setSelectedId(kosmosNodes.some(node => node.id === id) ? id : 'sabotage');
      setFilter('all'); setQuery('');
    }
    syncHash();
    if (window.matchMedia('(max-width: 760px)').matches) setView('list');
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);
  useEffect(() => {
    const area = canvas.current;
    if (!area) return;
    const observer = new ResizeObserver(() => {
      if (!manualZoom.current) setZoom(Math.max(.6, Math.min(1, area.clientWidth / 1200)));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, [view]);

  useEffect(() => {
    if (revealDetail.current && window.innerWidth <= 1400) {
      title.current?.focus({preventScroll: true});
      detail.current?.scrollIntoView({block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    revealDetail.current = false;
  }, [selectedId, expanded]);

  function select(id: string, reveal = true) {
    revealDetail.current = reveal;
    setExpanded(reveal);
    setSelectedId(id);
    // Connected entries stay reachable even when their category is currently filtered out.
    if (!visible.has(id)) { setFilter('all'); setQuery(''); }
    if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
  }
  function reset() {
    setFilter('all'); setQuery(''); select('sabotage', false); manualZoom.current = false;
    if (canvas.current) setZoom(Math.max(.6, Math.min(1, canvas.current.clientWidth / 1200)));
  }
  const detailPanel = (
      <section ref={detail} className="kosmos-detail" id="kosmos-detail" aria-labelledby="kosmos-selected-title" aria-live="polite" aria-atomic="true">
        <button type="button" className="kosmos-back" onClick={() => {
          main.current?.scrollIntoView({block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
          main.current?.querySelector<HTMLButtonElement>(`[data-kosmos-node="${selected.id}"]`)?.focus({preventScroll: true});
        }}>← {tr(lang, 'Back to selection', 'Zur Auswahl', 'Retour à la sélection', 'Volver a la selección')}</button>
        <p className="eyebrow">{category(selected.kind)}</p>
        {selected.image && <img className="kosmos-detail-image" src={selected.image} alt="" width={160} height={160}/>}
        <h2 ref={title} tabIndex={-1} id="kosmos-selected-title">{selected.title}</h2><p>{selected.copy[lang]}</p>
        <a className="textlink" href={languageHref(selected.href, lang)}>{selected.kind === 'release' ? tr(lang, 'Release & listening links', 'Release & Hörmöglichkeiten', 'Sortie et liens d’écoute', 'Lanzamiento y enlaces de escucha') : tr(lang, 'Read the story', 'Geschichte lesen', 'Lire l’histoire', 'Leer la historia')} →</a>
        <h3>{selected.id === 'sabotage' ? tr(lang, 'START HERE', 'STARTPUNKTE', 'POINTS DE DÉPART', 'PUNTOS DE PARTIDA') : tr(lang, 'CONNECTIONS', 'VERBINDUNGEN', 'CONNEXIONS', 'CONEXIONES')}</h3>
        <ul>{detailConnections.map(edge => {
          const other = kosmosNodes.find(node => node.id === (edge.from === selected.id ? edge.to : edge.from))!;
          return <li key={edge.from + ':' + edge.to}><button type="button" className="kosmos-related" onClick={() => select(other.id)}>{other.title} →</button><p>{edge.copy[lang]}</p><a className="kosmos-source" href={languageHref(edge.source, lang)}>{tr(lang, 'Source & context', 'Quelle & Kontext', 'Source et contexte', 'Fuente y contexto')} ↗</a></li>;
        })}</ul>
        {selected.id === 'sabotage' && <button type="button" className="kosmos-related" onClick={() => {
          setView('list'); setFilter('all'); setQuery(''); main.current?.focus({preventScroll: true}); main.current?.scrollIntoView({block: 'start'});
        }}>{tr(lang, 'All entries in the list', 'Alle Einträge in der Liste', 'Toutes les entrées en liste', 'Todas las entradas en la lista')} →</button>}
      </section>
  );
  return <div className="kosmos-explorer">
    <div className="kosmos-toolbar">
      <fieldset className="kosmos-filters"><legend>{tr(lang, 'Explore connections', 'Verbindungen entdecken', 'Explorer les liens', 'Explorar conexiones')}</legend>
        <button type="button" aria-pressed={filter === 'all'} onClick={() => { setFilter('all'); select('sabotage', false); }}>{tr(lang, 'All', 'Alles', 'Tout', 'Todo')}</button>
        {kosmosKinds.map(kind => <button key={kind.id} type="button" aria-pressed={filter === kind.id} onClick={() => { setFilter(kind.id); select('sabotage', false); }}>{kind.label[lang]}</button>)}
      </fieldset>
      <div className="kosmos-search"><label htmlFor="kosmos-search">{tr(lang, 'Search the cosmos', 'Kosmos durchsuchen', 'Rechercher dans le cosmos', 'Buscar en el cosmos')}</label><input id="kosmos-search" type="search" value={query} onChange={event => { setQuery(event.target.value); select('sabotage', false); }} placeholder="PANKOW, TUMULTE…"/></div>
      <div className="kosmos-view" role="group" aria-label={tr(lang, 'Display', 'Darstellung', 'Affichage', 'Vista')}>
        <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>{tr(lang, 'Map', 'Karte', 'Carte', 'Mapa')}</button>
        <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>{tr(lang, 'List', 'Liste', 'Liste', 'Lista')}</button>
        <button type="button" aria-label={tr(lang, 'Reset', 'Zurücksetzen', 'Réinitialiser', 'Restablecer')} onClick={reset}><span className="kosmos-reset-icon" aria-hidden="true">↺</span><span className="kosmos-reset-text">{tr(lang, 'Reset', 'Zurücksetzen', 'Réinitialiser', 'Restablecer')}</span></button>
      </div>
    </div>
    <p className="kosmos-count" role="status">{matches.length} {tr(lang, 'entries', 'Einträge', 'entrées', 'entradas')}<span className="kosmos-count-tip"> · {tr(lang, 'choose a point to reveal its connections.', 'wähle einen Punkt, um seine Verbindungen zu sehen.', 'choisissez un point pour découvrir ses liens.', 'elige un punto para descubrir sus conexiones.')}</span></p>
    <div className="kosmos-layout">
      <div className="kosmos-main" ref={main} tabIndex={-1}>
        {view === 'map' ? <>
          <div className="kosmos-zoom" role="group" aria-label={tr(lang, 'Map zoom', 'Kartenzoom', 'Zoom de la carte', 'Zoom del mapa')}>
            <button type="button" aria-label={tr(lang, 'Zoom out', 'Verkleinern', 'Dézoomer', 'Alejar')} disabled={zoom <= .6} onClick={() => { manualZoom.current = true; setZoom(value => Math.max(.6, value - .15)); }}>−</button>
            <span>{Math.round(zoom * 100)} %</span>
            <button type="button" aria-label={tr(lang, 'Zoom in', 'Vergrößern', 'Zoomer', 'Acercar')} disabled={zoom >= 1.4} onClick={() => { manualZoom.current = true; setZoom(value => Math.min(1.4, value + .15)); }}>+</button>
          </div>
          <div className="kosmos-canvas" ref={canvas} tabIndex={0} role="region" aria-label={tr(lang, 'Scrollable connection map. Use Tab to select points or switch to the list.', 'Scrollbare Verbindungskarte. Wähle Punkte mit Tab oder wechsle zur Liste.', 'Carte défilante. Utilisez Tab pour choisir les points ou passez à la liste.', 'Mapa desplazable. Usa Tab para elegir puntos o cambia a la lista.')}>
            <div style={{width: 1200 * zoom, height: 560 * zoom}}>
              <div className="kosmos-plane" style={{transform: `scale(${zoom})`}}>
                <svg viewBox="0 0 1200 560" aria-hidden="true" focusable="false">{kosmosEdges.filter(edge => visible.has(edge.from) && visible.has(edge.to)).map(edge => {
                  const from = kosmosNodes.find(node => node.id === edge.from)!;
                  const to = kosmosNodes.find(node => node.id === edge.to)!;
                  return <line key={edge.from + ':' + edge.to} x1={from.x} y1={from.y * .74 + 12} x2={to.x} y2={to.y * .74 + 12} className={edge.from === selected.id || edge.to === selected.id ? 'is-active' : ''}/>;
                })}</svg>
                {kosmosNodes.filter(node => visible.has(node.id)).map(node => <button type="button" key={node.id}
                  className={`kosmos-node kosmos-node-${node.kind}${node.id === selected.id ? ' is-selected' : ''}${connected.has(node.id) ? ' is-connected' : ''}`}
                  style={{left: node.x, top: node.y * .74 + 12}} data-kosmos-node={node.id} onClick={() => select(node.id)} aria-pressed={node.id === selected.id} aria-controls="kosmos-detail" aria-label={`${node.title} · ${category(node.kind)}`}>
                  {node.image && <img src={node.image} alt="" width={42} height={42} loading="lazy"/>}<span>{node.title}</span>
                </button>)}
              </div>
            </div>
          </div>
          <p className="kosmos-hint">{tr(lang, 'This is a map of connections, not geographic distances. Red lines highlight the selected point. Scroll within the map when zoomed in.', 'Diese Karte zeigt Verbindungen, keine geografischen Entfernungen. Rote Linien markieren den gewählten Punkt. Vergrößerte Ausschnitte kannst du innerhalb der Karte scrollen.', 'Cette carte représente des liens, pas des distances géographiques. Les lignes rouges soulignent le point choisi. Faites défiler la carte après un zoom.', 'Este mapa muestra conexiones, no distancias geográficas. Las líneas rojas resaltan el punto elegido. Desplázate dentro del mapa al ampliarlo.')}</p>
        </> : <ul className="kosmos-list">{[kosmosNodes[0], ...matches].map(node => <li key={node.id} className={expanded && selected.id === node.id ? 'is-open' : undefined}>
          <button type="button" data-kosmos-node={node.id} aria-pressed={selected.id === node.id}
            aria-expanded={expanded && selected.id === node.id} aria-controls={selected.id === node.id && expanded ? 'kosmos-detail' : undefined}
            onClick={() => {
              if (selected.id === node.id && expanded) { setExpanded(false); revealDetail.current = false; }
              else select(node.id);
            }}><span>{node.title}</span><small>{category(node.kind)}</small><span className="kosmos-list-toggle" aria-hidden="true">{expanded && selected.id === node.id ? '−' : '+'}</span></button>
          {expanded && selected.id === node.id && detailPanel}
        </li>)}</ul>}

        {!matches.length && <p>{tr(lang, 'No matching entries. Try a different search or reset the filters.', 'Keine passenden Einträge. Ändere die Suche oder setze die Filter zurück.', 'Aucune entrée. Modifiez la recherche ou réinitialisez les filtres.', 'No hay resultados. Cambia la búsqueda o restablece los filtros.')}</p>}
      </div>
      {view === 'map' && detailPanel}
    </div>
  </div>;
}
