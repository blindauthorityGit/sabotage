"use client";
import ArchiveFindTeaser from './ArchiveFindTeaser';
import ListeningRoom from './ListeningRoom';
import Newsletter from './Newsletter';
import {displayDate, displayStatus} from '../lib/release-display';
import {useEffect, useRef, useState} from 'react';
import type {Page,Module,Release,Link,Localized,NewsItem,RandomItem} from '../lib/content';
import {normalizeReleaseTitle, releaseArtworkKey} from '../lib/release-artwork';
import SiteHeader from './SiteHeader';
import Spreadshop from './Spreadshop';
import {languageHref, locales, tr, type Language} from '../lib/language';
import {translateText} from '../lib/translations';
import {newsPath, releasePath} from '../lib/detail-paths';
import {newsDate} from '../lib/news-copy';
import NewsBody from './NewsBody';
import randomGallery from '../lib/random-gallery.json';
import archiveData from '../lib/archive-data.json';
const local=(value:Localized|undefined,lang:Language)=>normalizeReleaseTitle(value?.[lang] || translateText(lang, value?.en || value?.de || ''));
function External({item, lang = 'en'}:{item:Link;lang?:Language}){if(!item.enabled||!item.url)return null;return <a href={item.url} target={item.url.startsWith('mailto:')?undefined:'_blank'} rel="noopener noreferrer">{translateText(lang, item.label)} ↗</a>}
function Art({url,title,lang}:{url?:string;title:string;lang:Language}){return url?<img className="cover" src={url} alt={title}/>:<div className="art-placeholder"><img src="/assets/sabotage-symbol.png" alt=""/><span>{tr(lang,'ARTWORK PENDING','COVER FOLGT','POCHETTE À VENIR','PORTADA PENDIENTE')}</span></div>}
function releaseDate(release:Release){return release.digitalReReleaseDate||release.originalReleaseDate}
const vinylPhotos = {
  black: {
    height: 1250,
    alt: {en: 'Black vinyl edition', de: 'Schwarze Vinyl-Edition'},
    description: {en: 'Black Vinyl with inlay', de: 'Schwarzes Vinyl mit Einleger'},
  },
  red: {
    height: 1500,
    alt: {en: 'Red vinyl edition', de: 'Rote Vinyl-Edition'},
    description: {en: 'Red Vinyl, Inlay, T-Shirt, Buttons, Sticker-Set', de: 'Rotes Vinyl, Einleger, T-Shirt, Buttons, Sticker-Set'},
  },
};

function ReleaseEditions({release, lang}: {release: Release; lang: Language}) {
  const hasVinylPhotos = releaseArtworkKey(release) === 'no-bottom-no-top';

  return (
    <div className="tags">
      {release.editions?.map((edition, index) => {
        const color = edition.color?.trim().toLowerCase();
        const photo = hasVinylPhotos && edition.format?.trim().toLowerCase() === 'vinyl'
          && (color === 'black' || color === 'red') ? vinylPhotos[color] : null;
        const colorName = color === 'black' ? tr(lang, 'Black', 'Schwarz', 'noir', 'negro')
          : color === 'red' ? tr(lang, 'Red', 'Rot', 'rouge', 'rojo') : edition.color;
        const format = edition.format?.toLowerCase() === 'vinyl' ? tr(lang,'Vinyl','Vinyl','vinyle','vinilo') : edition.format;
        const label = photo ? (color === 'red' ? tr(lang, 'Red vinyl', 'Rotes Vinyl', 'Vinyle rouge', 'Vinilo rojo') : tr(lang, 'Black vinyl', 'Schwarzes Vinyl', 'Vinyle noir', 'Vinilo negro')) : (lang === 'fr' || lang === 'es'
          ? [edition.quantity, format, colorName] : [edition.quantity, colorName, format]).filter(Boolean).join(' ');

        return photo ? (
          <div className="vinyl-edition" key={index}>
            <span>{label}</span>
            <p className="vinyl-edition-description">{local(photo.description, lang)}</p>
            <img
              src={`/assets/no-bottom-no-top-${color}-vinyl.webp`}
              alt={local(photo.alt, lang)}
              width={1000}
              height={photo.height}
              loading="lazy"
            />
            <a className="btn primary vinyl-order" href={color === 'red'
              ? 'https://www.emmobizrecords.de/shop/sabotage-no-bottom-no-top-special-edition-voe-15.01.2027/'
              : 'https://www.emmobizrecords.de/shop/sabotage-no-bottom-no-top-voe-15.01.2027/'} target="_blank" rel="noopener noreferrer">
              {tr(lang, 'ORDER VINYL', 'VINYL BESTELLEN', 'COMMANDER LE VINYLE', 'PEDIR VINILO')} ↗
            </a>
          </div>
        ) : <span key={index}>{label}</span>;
      })}
    </div>
  );
}

function ReleaseCard({release,lang,today}:{release:Release;lang:Language;today:string}){const date=releaseDate(release);return <article className="release-card"><Art url={release.coverUrl} title={normalizeReleaseTitle(release.title)} lang={lang}/><div className="release-card-copy"><small>{normalizeReleaseTitle(release.artist || 'SABOTAGE QCQC?')} / {displayStatus(release.releaseStatus, date, today, lang)}{date?` / ${displayDate(date, lang)}`:''}</small><h3><a href={languageHref(releasePath(release), lang)}>{normalizeReleaseTitle(release.title)}</a></h3><p>{release.labelUrl?<a href={release.labelUrl} target="_blank" rel="noopener noreferrer">{release.label} ↗</a>:release.label||''}</p><div className="inline-links">{release.links?.map((l,i)=><External key={i} item={l} lang={lang}/>)}</div></div></article>}
const emptyNews: NewsItem[] = [];

function NewsSection({items, lang, header, today}: {
  items: NewsItem[]; lang: Language; header: React.ReactNode; today: string;
}) {
  const [selectedId, setSelectedId] = useState('');
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function syncSelection() {
      const hash = window.location.hash;
      const item = items.find(item => hash === `#news-${item._id}`);
      setSelectedId(item?._id ?? '');
      if (item) panel.current?.scrollIntoView({block: 'start'});
    }
    syncSelection();
    window.addEventListener('hashchange', syncSelection);
    return () => window.removeEventListener('hashchange', syncSelection);
  }, [items]);

  const news = items.map(item => {
    const isoDate = newsDate(item);
    const date = isoDate ? new Date(isoDate + 'T00:00:00Z') : null;
    const validDate = date && !Number.isNaN(date.getTime()) ? date : null;
    const shortDate = validDate ? displayDate(isoDate, lang) : null;
    return {...item, isoDate, shortDate, fullDate: validDate ? displayDate(isoDate, lang) : null};
  }).sort((a, b) => (b.isoDate ?? '').localeCompare(a.isoDate ?? ''));

  const item = news.find(item => item._id === selectedId) ?? news.find(item => !item.isoDate || item.isoDate <= today) ?? news[0];

  return (
    <section className="section news" id="news">
      {header}
      <div className="news-layout">
        <div className="news-articles" ref={panel} aria-live="polite">
          {item && (
            <article className="news-article" id={`news-${item._id}`} key={item._id}>
              {item.isoDate && item.isoDate > today && <p className="eyebrow">{tr(lang, 'ANNOUNCEMENT', 'ANKÜNDIGUNG', 'ANNONCE', 'ANUNCIO')}</p>}
              {item.shortDate && <time className="news-date" dateTime={item.isoDate}>{item.shortDate}</time>}
              <h3>{normalizeReleaseTitle(item.title)}</h3>
              {item.imageUrl && (
                <img className="news-image" src={item.imageUrl} alt={local(item.imageAlt, lang)}
                  width={item.imageWidth} height={item.imageHeight} loading="lazy"
                  style={item.imageClipPath ? {clipPath: item.imageClipPath} : undefined}/>
              )}
              <NewsBody item={item} lang={lang} compact/>
              <p><a className="textlink" href={languageHref(newsPath(item), lang)}>{tr(lang, 'Read more', 'Weiterlesen', 'Lire la suite', 'Leer más')} →</a></p>
            </article>
          )}
        </div>
        <aside className="news-index" aria-label={tr(lang,'News headlines','News-Überschriften','Titres des actualités','Titulares de noticias')}>
          <span className="eyebrow red">HEADLINES</span>
          {news.map(entry => (
            <a key={entry._id} href={languageHref(newsPath(entry), lang)}
              aria-current={entry._id === item?._id ? 'true' : undefined}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                const hash = `#news-${entry._id}`;
                if (window.location.hash !== hash) window.history.pushState(null, '', hash);
                setSelectedId(entry._id);
                if (panel.current && (window.matchMedia('(max-width: 760px)').matches ||
                  panel.current.getBoundingClientRect().top < 110)) {
                  panel.current.scrollIntoView({block: 'start'});
                }
              }}>
              {entry.fullDate && <time className="news-date" dateTime={entry.isoDate}>{entry.fullDate}</time>}
              {entry.isoDate && entry.isoDate > today && <small>{tr(lang, 'Announcement · ', 'Ankündigung · ', 'Annonce · ', 'Anuncio · ')}</small>}
              {normalizeReleaseTitle(entry.title)}
            </a>
          ))}
        </aside>
      </div>
    </section>
  );
}

const sections = [
  {key: 'hero', label: '01 SABOTAGE QCQC? / 2026-2027'},
  {key: 'statement', label: '02 STATEMENT / MANIFEST'},
  {key: 'news', label: '03 NEWS GRID'},
  {key: 'feature', label: "04 WHAT'S NEXT"},
  {key: 'forthcoming-releases', label: '05 FORTHCOMING RELEASES'},
  {key: 'current-releases', label: '06 LATEST NEW RELEASES'},
  {key: 'catalogue', label: '07 DIGITAL BACK CATALOGUE'},
  {key: 'wear', label: '08 SABOTAGE PROTEST WEAR'},
  {key: 'archive', label: '09 ARCHIVE GRID'},
  {key: 'labels', label: '10 LINKGRID LABELS'},
  {key: 'links', label: '11 LINKLIST'},
];

function sectionPosition(module: Module) {
  const key = module._key === 'single' ? 'current-releases' : module._key;
  const position = sections.findIndex(section => section.key === key);
  if (position !== -1) return position;

  const fallbackKeys: Readonly<Record<string, string>> = {
    module_hero: 'hero',
    module_statement: 'statement',
    module_newsGrid: 'news',
    module_releaseFeature: 'feature',
    module_releaseGrid: module.releaseCategory === 'current' ? 'current-releases' : 'catalogue',
    module_archiveGrid: 'archive',
  };
  const fallback = sections.findIndex(section => section.key === fallbackKeys[module._type]);
  return fallback === -1 ? sections.length : fallback;
}

function RandomGallery({items, lang}: {items?: RandomItem[]; lang: Language}) {
  const gallery = [...(items ?? []), ...randomGallery];
  return (
    <section className="random-gallery" id="random" aria-labelledby="random-title">
      <h3 id="random-title">RANDOM</h3>
      <ul className="random-gallery-grid">
        {gallery.map((item: RandomItem) => (
          <li key={item._id}>
            <a href={item.fileUrl === '/the-iron-heel' ? languageHref(item.fileUrl, lang) : item.fileUrl || item.imageUrl} target={item.fileUrl === '/the-iron-heel' ? undefined : '_blank'} rel="noopener noreferrer">
              {item.imageUrl && (
                <img src={item.imageUrl} alt="" width={item.width} height={item.height} loading="lazy"/>
              )}
              <span>{item.title} ↗</span>
            </a>
            {item.description && <p>{local(item.description, lang)}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

const wearPhotos = [
  {
    "src": "/assets/wear-vintage.png",
    "width": 700,
    "height": 771,
    "alt": {
      "en": "Vintage T-shirt, back print",
      "de": "Vintage-T-Shirt mit Rückendruck",
      "fr": "T-shirt vintage, imprimé au dos",
      "es": "Camiseta vintage con estampado en la espalda"
    }
  },
  {
    "src": "/assets/wear-oversize.png",
    "width": 700,
    "height": 782,
    "alt": {
      "en": "Black oversized T-shirt",
      "de": "Schwarzes Oversize-T-Shirt",
      "fr": "T-shirt oversize noir",
      "es": "Camiseta oversize negra"
    }
  },
  {
    "src": "/assets/wear-tank.png",
    "width": 700,
    "height": 1061,
    "alt": {
      "en": "Black NO BOTTOM NO TOP tank top",
      "de": "Schwarzes NO BOTTOM NO TOP Tanktop",
      "fr": "Débardeur noir NO BOTTOM NO TOP",
      "es": "Camiseta de tirantes negra NO BOTTOM NO TOP"
    }
  },
  {
    "src": "/assets/wear-sweatshirt.png",
    "width": 700,
    "height": 840,
    "alt": {
      "en": "Grey SABOTAGE sweatshirt",
      "de": "Graues SABOTAGE-Sweatshirt",
      "fr": "Sweat-shirt gris SABOTAGE",
      "es": "Sudadera gris SABOTAGE"
    }
  },
  {
    "src": "/assets/wear-distressed.png",
    "width": 700,
    "height": 820,
    "alt": {
      "en": "Distressed black SABOTAGE T-shirt",
      "de": "Schwarzes SABOTAGE-T-Shirt im Distressed-Look",
      "fr": "T-shirt noir SABOTAGE effet usé",
      "es": "Camiseta negra SABOTAGE con efecto desgastado"
    }
  },
  {
    "src": "/assets/wear-grunge.png",
    "width": 700,
    "height": 896,
    "alt": {
      "en": "Fitted black NO BOTTOM NO TOP T-shirt",
      "de": "Tailliertes schwarzes NO BOTTOM NO TOP T-Shirt",
      "fr": "T-shirt noir cintré NO BOTTOM NO TOP",
      "es": "Camiseta negra entallada NO BOTTOM NO TOP"
    }
  },
  {
    "src": "/assets/wear-chest-logo.png",
    "width": 700,
    "height": 925,
    "alt": {
      "en": "Black T-shirt with NO BOTTOM NO TOP chest print",
      "de": "Schwarzes T-Shirt mit NO BOTTOM NO TOP Brustdruck",
      "fr": "T-shirt noir avec imprimé NO BOTTOM NO TOP sur la poitrine",
      "es": "Camiseta negra con estampado NO BOTTOM NO TOP en el pecho"
    }
  },
  {
    "src": "/assets/wear-raglan.png",
    "width": 700,
    "height": 604,
    "alt": {
      "en": "White cropped raglan T-shirt with black sleeves",
      "de": "Weißes Crop-Raglan-Shirt mit schwarzen Ärmeln",
      "fr": "T-shirt raglan court blanc à manches noires",
      "es": "Camiseta raglán corta blanca con mangas negras"
    }
  },
  {
    "src": "/assets/wear-grey-shirt.png",
    "width": 700,
    "height": 933,
    "alt": {
      "en": "Grey SABOTAGE T-shirt",
      "de": "Graues SABOTAGE-T-Shirt",
      "fr": "T-shirt gris SABOTAGE",
      "es": "Camiseta gris SABOTAGE"
    }
  }
];

function Section({module, lang, index, today}: {module: Module; lang: Language; index: number; today: string}) {
  const type = module._type.replace('module_', '');
  const heading = module._type === 'module_releaseFeature' && module._key !== 'single'
    ? "LET'S GET PHYSICAL"
    : local(module.heading, 'en');
  const intro = local(module.intro, lang);
  const releases = module.releaseRefs || [];
  const wearTitle = type === 'linkGrid' ? heading.match(/^(SABOTAGE)\s+(WEAR)(\s*\/.*)?$/i) : null;
  const isWear = module._key === 'wear' || wearTitle !== null;
  const sectionLabel = (isWear ? sections.find(section => section.key === 'wear') : sections[sectionPosition(module)])?.label
    ?? `${String(index).padStart(2, '0')} ${type.toUpperCase()}`;
  const titleWithPrefix = heading.match(/^(THE|DAS|BACK|LATEST|AKTUELLER|CURRENT|AKTUELLE|LISTEN &|HÖREN &)\s+(.+)$/i);
  const titleWithSuffix = heading.match(/^(.+?)\s+(\/\s*.+)$/);
  const graphic = isWear
    ? {src: '/assets/sabotage-fist.png', width: 640, height: 827}
    : type === 'statement'
      ? {src: '/assets/sabotage-roundel.webp', width: 640, height: 681}
      : null;
  const header = (
    <div className={graphic ? 'section-head section-head-illustrated' : 'section-head'}>
      {module._key !== 'single' && <span className="index">{sectionLabel}</span>}
      <h2 className={wearTitle ? 'wear-title' : undefined}>
        {wearTitle ? (
          <>
            {wearTitle[1]} <span className="wear-title-accent">{wearTitle[2]}</span>
            {wearTitle[3] && <span className="wear-title-status">{wearTitle[3]}</span>}
          </>
        ) : titleWithPrefix ? (
          <><span className="headline-prefix">{titleWithPrefix[1]}</span> {titleWithPrefix[2]}</>
        ) : titleWithSuffix ? (
          <>{titleWithSuffix[1]} <span className="headline-suffix">{titleWithSuffix[2]}</span></>
        ) : heading}
      </h2>
      {graphic && <img className="section-head-mark" {...graphic} alt="" loading="lazy"/>}
      {intro && type !== 'statement' && <p>{intro}</p>}
    </div>
  );
if (type === 'hero') {
  const titleLines = heading.match(/^(NO BOTTOM\s*[-–—])\s+(NO TOP)$/i);
  return <section className="hero" id="top"><div className="hero-copy"><p className="eyebrow">01 SABOTAGE QCQC? <span className="red">/</span> 2026-2027</p><h1>{titleLines ? <>{titleLines[1]} <span className="hero-title-emphasis">{titleLines[2]}</span></> : heading}</h1><p className="hero-label">{intro}</p><div className="actions"><a className="btn primary" href="#listen">{tr(lang,'LISTEN NOW','JETZT ANHÖREN','ÉCOUTER','ESCUCHAR AHORA')}</a><a className="btn ghost" href="#current-releases">{tr(lang,'EXPLORE RELEASE','RELEASE ENTDECKEN','DÉCOUVRIR LA SORTIE','DESCUBRIR EL LANZAMIENTO')}</a></div></div><div className="hero-art"><img src="/assets/sabotage-symbol.png" alt="SABOTAGE emblem"/></div></section>;
}
if(type==='releaseFeature'){const r=releases[0];const date=r&&releaseDate(r);return <section className="section releases" id={module._key==='single'?'the-flood':'releases'}>{header}{r?<div className="feature"><div><Art url={r.coverUrl} title={normalizeReleaseTitle(r.title)} lang={lang}/><div className="inline-links">{r.links?.map((l,i)=><External key={i} item={l} lang={lang}/>)}</div></div><div><p className="eyebrow red">{r.labelUrl?<a href={r.labelUrl} target="_blank" rel="noopener noreferrer">{r.label} ↗</a>:r.label}{date?` / ${displayDate(date, lang)}`:''}</p><h3><a href={languageHref(releasePath(r), lang)}>{normalizeReleaseTitle(r.title)}</a></h3><div className="release-description">{(local(r.description,lang)|| (tr(lang,'Limited vinyl edition.','Limitierte Vinyl-Edition.','Édition vinyle limitée.','Edición limitada en vinilo.'))).split('\n\n').map((paragraph,i)=><p key={i}>{paragraph.split('\n').map((line,j)=><span key={j}>{j>0&&<br/>}{line}</span>)}</p>)}</div><ReleaseEditions release={r} lang={lang}/></div></div>:<p>{tr(lang,'Release details will follow.','Details zur Veröffentlichung folgen.','Les détails de la sortie suivront.','Los detalles del lanzamiento se anunciarán más adelante.')}</p>}</section>}
if (module._key === 'forthcoming-releases') return (
  <section className="section catalogue" id="forthcoming-releases">
    {header}
    <div className="forthcoming-announcement">
      <div>
        <h3>SABOTAGE QCQC? – MORE TO COME!</h3>
        <p><strong>THE NEXT CHAPTER.</strong></p>
        <p>{tr(lang,
          'GONE, EN ORDRE and THE FLOOD mark the return of SABOTAGE QCQC?. Discover the current digital releases below.',
          'GONE, EN ORDRE und THE FLOOD markieren die Rückkehr von SABOTAGE QCQC?. Die aktuellen digitalen Releases findest du unten.',
          'GONE, EN ORDRE et THE FLOOD marquent le retour de SABOTAGE QCQC?. Retrouvez les sorties numériques actuelles ci-dessous.',
          'GONE, EN ORDRE y THE FLOOD marcan el regreso de SABOTAGE QCQC?. Descubre los lanzamientos digitales actuales más abajo.'
        )}</p>
        <p>{tr(lang,
          'Blending uncompromising EBM, driving industrial beats, electro clash and electronic experimentation, the band continues to push its distinctive sound forward without losing sight of its roots.',
          'Mit kompromisslosem EBM, treibenden Industrial-Beats, Electroclash und elektronischen Experimenten entwickelt die Band ihren unverwechselbaren Sound weiter, ohne ihre Wurzeln aus dem Blick zu verlieren.',
          'En mêlant EBM sans compromis, rythmes industriels entraînants, electroclash et expérimentation électronique, le groupe fait évoluer son son singulier tout en gardant ses racines en vue.',
          'Entre EBM sin concesiones, ritmos industriales contundentes, electroclash y experimentación electrónica, la banda sigue desarrollando su sonido inconfundible sin perder de vista sus raíces.'
        )}</p>
        <p><strong>{tr(lang,
          'A brand-new full-length album is set to follow in 2027.',
          'Für 2027 ist ein komplett neues Album geplant.',
          'Un tout nouvel album est prévu pour 2027.',
          'En 2027 está previsto un álbum completamente nuevo.'
        )}</strong> {tr(lang,
          'New music, new energy, same attitude: provocative, direct and uncompromising.',
          'Neue Musik, neue Energie, dieselbe Haltung: provokant, direkt und kompromisslos.',
          'Nouvelle musique, nouvelle énergie, même attitude : provocatrice, directe et sans compromis.',
          'Nueva música, nueva energía, la misma actitud: provocadora, directa y sin concesiones.'
        )}</p>
        <p><strong>SABOTAGE QCQC? IS BACK. AND THIS IS JUST THE BEGINNING.</strong></p>
      </div>
      <div className="forthcoming-mark" aria-hidden="true">?</div>
    </div>
  </section>
);
if(type==='releaseGrid'){
  const isCurrent = module._key === 'current-releases' || module.releaseCategory === 'current';
  return <section className="section catalogue" id={isCurrent ? 'current-releases' : 'catalogue'}>
    {header}
    <div className="release-grid">{releases.map(r=><ReleaseCard key={r._id} release={r} lang={lang} today={today}/>)}</div>
    {!isCurrent && <p className="archive-entry"><a className="btn primary" href={languageHref('/archive/history', lang)}>HISTORY ↗</a></p>}
  </section>;
}
if(type==='archiveGrid')return <section className="section archive" id="archive">{header}<ArchiveFindTeaser lang={lang}/><p className="archive-entry"><a className="btn primary" href={languageHref('/archive/history', lang)}>HISTORY ↗</a></p><div className="archive-title-list"><h3>RELEASES</h3><ul><li>ANNORLUNDA <span>1994</span></li><li>LES ENFANTS SAUVAGES <span>1995</span></li><li>TUMULTE <span>1993</span></li><li>DEUTSCHER HERBST ’77 <span>1996</span></li><li>NO BOTTOM - NO TOP <span>2027 · VINYL EP</span></li><li>THE FLOOD <span>2026 · DIGITAL SINGLE</span></li><li>LIBERTINAGE</li><li>SEXPLOITATION CINEMA</li><li>SCHLAGER</li><li>GODDESS</li><li>ACOUSTIC COSTUMES</li><li>CONCRETE</li></ul></div><div className="archive-tracklists"><h3>TRACK & COMPILATION ARCHIVE</h3><p className="archive-note">{tr(lang,'Track positions from the complete archive. Tracks on different releases are listed separately.','Trackpositionen aus dem Gesamtarchiv. Gleiche Titel auf verschiedenen Veröffentlichungen bleiben separat aufgeführt.','Positions des titres dans les archives. Les titres parus sur différentes sorties sont indiqués séparément.','Posiciones de los temas en el archivo. Los temas que aparecen en distintos lanzamientos se enumeran por separado.')}</p>{Object.entries(archiveData.tracks.reduce<Record<string, typeof archiveData.tracks>>((groups,track)=>{(groups[track.release||tr(lang,'More tracks','Weitere Titel','Autres titres','Más temas')]??=[]).push(track);return groups},{})).map(([release,tracks])=><details key={release}><summary>{release}<span>{tracks.length} {tr(lang,'tracks','Titel','titres','temas')}</span></summary><ol>{tracks.map((track,i)=><li key={`${release}-${i}`}><span>{track.title}{track.version?` — ${track.version}`:''}</span><small>{track.year}{track.position?` · Track ${track.position}`:''}</small></li>)}</ol></details>)}<details><summary>Samplers & Compilations<span>{archiveData.compilations.length} {tr(lang,'documented entries','dokumentierte Einträge','entrées documentées','entradas documentadas')}</span></summary><ol>{archiveData.compilations.map((item,i)=><li key={`comp-${i}`}><span>{item.title}{item.version?` — ${item.version}`:''}</span><small>{item.compilation}{item.year?` · ${item.year}`:''}</small></li>)}</ol></details></div><div className="archive-items">{module.archiveRefs?.map(a=><article key={a._id}><Art url={a.imageUrl} title={normalizeReleaseTitle(a.title)} lang={lang}/><h3>{normalizeReleaseTitle(a.title)}</h3></article>)}</div><div className="archive-discogs"><a href="https://www.discogs.com/artist/69880-Sabotage-QCQC?superFilter=Appearances&subFilter=Compilations" target="_blank" rel="noopener noreferrer">DISCOGS ↗</a></div><div className="kosmos-teaser"><p className="eyebrow">SABOTAGE QCQC?</p><h3>KOSMOS</h3><p>{tr(lang, 'Follow the connections between releases, artists, studios and ideas.', 'Entdecke die Verbindungen zwischen Releases, Künstlern, Studios und Ideen.', 'Découvrez les liens entre sorties, artistes, studios et idées.', 'Descubre las conexiones entre lanzamientos, artistas, estudios e ideas.')}</p><a className="btn ghost" href={languageHref('/kosmos', lang)}>{tr(lang, 'EXPLORE THE MAP', 'KARTE ENTDECKEN', 'EXPLORER LA CARTE', 'EXPLORAR EL MAPA')} →</a></div><RandomGallery items={module.randomRefs} lang={lang}/></section>;
if (type === 'newsGrid') return <NewsSection items={module.newsRefs ?? emptyNews} lang={lang} header={header} today={today}/>;
if(type==='mediaGrid')return <section className="section" id="media">{header}<div className="linkgrid">{module.mediaRefs?.filter(m=>m.url).map(m=><a key={m._id} href={m.url} target="_blank" rel="noopener noreferrer">{normalizeReleaseTitle(m.title)} ↗</a>)}</div></section>;
if (type === 'statement') return (
  <section className="section about" id="about">
    {header}
    <p className="statement">{intro}</p>
    <a className="btn primary manifesto-link" href={languageHref("/manifesto", lang)}>MANIFESTO ↗</a>
    <small className="manifest-names">ISABELLE GERNAND, MARC WERNER, DETLEF WEINREICH, JOHANNES BUCHNER</small>
  </section>
);
if (type === 'linkGrid') {
  return (
    <section className="section connect" id={isWear ? 'wear' : 'connect'}>
      {header}
      <div className="linkgrid">
        {module.links?.map((link, i) => <External key={i} item={link} lang={lang}/>)}
      </div>
      {isWear && (
        <div className="wear-photos">
          {wearPhotos.map(({src, width, height, alt}) => (
            <img key={src} src={src} width={width} height={height} loading="lazy" alt={alt[lang]}/>
          ))}
        </div>
      )}
      {isWear && <Spreadshop lang={lang}/>}
    </section>
  );
}
return null}
function ContactSection({lang}: {lang: Language}) {
  return (
    <section className="section connect" id="contact" aria-labelledby="contact-heading">
      <div className="section-head">
        <span className="index">12 CONTACT</span>
        <h2 id="contact-heading">CONTACT &amp; PROMO</h2>
      </div>
      <address className="promo-contact">
        <strong>SABOTAGE QCQC?</strong><br/>
        @ SABOCON GmbH<br/>
        Alte Bogengasse 25<br/>
        D-63303 Dreieich<br/>
        {tr(lang, 'Germany', 'Deutschland', 'Allemagne', 'Alemania')}<br/>
        <a className="textlink" href="mailto:contact@sabocon.com">contact@sabocon.com</a>
      </address>
    </section>
  );
}

export default function Site({page,contactEmail,lang,today,newsletterEnabled}:{page:Page;contactEmail:string;lang:Language;today:string;newsletterEnabled:boolean}){const modules=page.modules.filter(m=>m.enabled!==false).sort((a,b)=>sectionPosition(a)-sectionPosition(b));return <div lang={lang} className="site-language"><SiteHeader lang={lang} path="/"/><main className="site-content">{modules.map((m,i)=><div className="site-module" key={m._key||i}><Section module={m} index={i+1} lang={lang} today={today}/>{m._type === 'module_hero' && <ListeningRoom lang={lang}/>}</div>)}<Newsletter lang={lang} enabled={newsletterEnabled}/><ContactSection lang={lang}/></main><footer><span>© {new Date().getFullYear()} SABOTAGE QCQC?</span><span>QU'EST-CE QUE C'EST?</span><a href={'mailto:'+contactEmail}>{contactEmail}</a><a href={languageHref("/impressum", lang)}>{tr(lang,'LEGAL NOTICE','IMPRESSUM','MENTIONS LÉGALES','AVISO LEGAL')}</a><a href={languageHref("/impressum#disclaimer", lang)}>{tr(lang,'DISCLAIMER','DISCLAIMER','RESPONSABILITÉ','RESPONSABILIDAD')}</a></footer></div>}
