import Link from 'next/link';
import type {ReactNode} from 'react';
import SiteHeader from '../../components/SiteHeader';
import StructuredData from '../../components/StructuredData';
import {languageHref, readLanguage, tr} from '../../lib/language';
import {absoluteUrl, pageMetadata, type SearchProps} from '../../lib/seo';
import original from './text.json';
import localized from './localized.json';
import illustrations from './illustrations.json';

const path = '/the-iron-heel';
const names = [
  'SABOTAGE QCQC?', 'JACK LONDON', 'GEORGE ORWELL', 'ALDOUS HUXLEY',
  'JEAN BAUDRILLARD', 'LEON TROTSKY', 'ANDRÉ BRETON', 'BONG JOON-HO', 'ISABELLE',
  'LONDON', 'ORWELL', 'HUXLEY', 'BAUDRILLARD', 'TROTSKY',
  'THE IRON HEEL', 'SOUVENIR', 'SO WHAT?', 'THE FLOOD', 'IMPULS KONTAKT',
  'SO FUCKED UP', 'LITTLE PEOPLE', 'HAPPY SLAVES', 'CONTROL',
  'NINETEEN EIGHTY-FOUR', 'BRAVE NEW WORLD', 'PARASITE',
  'FOR A CRITIQUE OF THE POLITICAL ECONOMY OF THE SIGN', 'SIMULACRA AND SIMULATION',
  'LITERATURE AND REVOLUTION', 'FASCISM: WHAT IT IS AND HOW TO FIGHT IT',
  'MANIFESTO FOR AN INDEPENDENT REVOLUTIONARY ART', 'DIE MÄULER AUF!',
];
const expression = new RegExp('(' + [...names].sort((a, b) => b.length - a.length)
  .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
const keywords = /(\b(?:freedom|power|resistance|transformation|revelation|obedience|Freiheit|Macht|Widerstand|Transformation|Enthüllung|Gehorsam|liberté|pouvoir|résistance|révélation|obéissance|libertad|poder|resistencia|transformación|revelación|obediencia)\b)/gi;

function normalized(text: string) {
  return text.replace(/\bSABOTAGE\b(?! QCQC\?| - QU'EST-CE QUE C'EST\?)/g, 'SABOTAGE QCQC?');
}
function emphasis(text: string): ReactNode {
  return normalized(text).split(expression).map((part, index) => index % 2
    ? <strong className="iron-name" key={index}>{part.toUpperCase()}</strong>
    : part.split(keywords).map((word, n) => n % 2
      ? <strong className="iron-keyword" key={`${index}-${n}`}>{word}</strong> : word));
}
function isStatement(text: string) {
  return text === text.toUpperCase() && /[A-Z]/.test(text);
}
function bodyBlocks(paragraphs: string[]) {
  const blocks: string[][] = [];
  for (const paragraph of paragraphs) {
    const previous = blocks.at(-1);
    const short = paragraph.split(/\s+/).length <= 9 && !isStatement(paragraph);
    if (short && previous && previous.every(line => line.split(/\s+/).length <= 9 && !isStatement(line))) {
      previous.push(paragraph);
    } else blocks.push([paragraph]);
  }
  return blocks;
}

export async function generateMetadata({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  return pageMetadata({path, lang, title: 'THE IRON HEEL | SABOTAGE QCQC?', type: 'article',
    description: tr(lang,
      'The literary, cinematic and philosophical foundations of SABOTAGE QCQC?: power, freedom, resistance and transformation.',
      'Die literarischen, filmischen und philosophischen Grundlagen von SABOTAGE QCQC?: Macht, Freiheit, Widerstand und Transformation.',
      'Les fondements littéraires, cinématographiques et philosophiques de SABOTAGE QCQC? : pouvoir, liberté, résistance et transformation.',
      'Los fundamentos literarios, cinematográficos y filosóficos de SABOTAGE QCQC?: poder, libertad, resistencia y transformación.'),
    keywords: [...names, 'EBM', 'Electronic Body Music', 'NO BOTTOM - NO TOP'],
  });
}

export default async function IronHeel({searchParams}: SearchProps) {
  const lang = readLanguage((await searchParams).lang);
  const copy = lang === 'en' ? original : localized[lang];
  const closingQuote = copy.sections[20].paragraphs.slice(25)
    .filter(line => line !== 'SABOTAGE QCQC?')
    .map(line => line.startsWith('SABOTAGE —') ? "SABOTAGE - QU'EST-CE QUE C'EST?" : line).join(' ');
  const anchor = (index: number) => `chapter-${index + 1}`;
  return <>
    <SiteHeader lang={lang} path={path}/>
    <StructuredData data={{'@type': 'Article', headline: 'THE IRON HEEL', inLanguage: lang,
      url: absoluteUrl(languageHref(path, lang)),
      author: {'@type': 'MusicGroup', name: 'SABOTAGE QCQC?', url: absoluteUrl('/')},
    }}/>
    <main className="site-content iron-heel" lang={lang} id="iron-top">
      <header className="iron-hero">
        <div className="iron-hero-heading">
          <h1 lang="en"><span>THE</span><span>IRON</span><span>HEEL</span></h1>
          <span className="iron-question" aria-hidden="true">?</span>
        </div>
        <div className="iron-hero-copy">
          <p className="iron-lead">{copy.intro[0]}</p>
          <p>{copy.intro[1]}</p>
          <Link className="textlink" href={languageHref('/manifesto', lang)}>MANIFESTO ↗</Link>
        </div>
      </header>
      <details className="iron-contents">
        <summary>{tr(lang, 'EXPLORE THE CHAPTERS', 'KAPITEL ENTDECKEN', 'EXPLORER LES CHAPITRES', 'EXPLORAR LOS CAPÍTULOS')} <span aria-hidden="true">↓</span></summary>
        <nav aria-label={tr(lang, 'Chapters', 'Kapitel', 'Chapitres', 'Capítulos')}>
          {original.sections.map((section, index) => <a href={`#${anchor(index)}`} key={index} lang="en">
            <span>{String(index + 1).padStart(2, '0')}</span>{normalized(section.heading)}
          </a>)}
        </nav>
      </details>
      {copy.sections.map((section, index) => (
        <section key={index} id={anchor(index)} aria-labelledby={`${anchor(index)}-title`}
          className={`iron-chapter${[3, 11, 17, 20].includes(index) ? ' iron-chapter-impact' : ''}${index >= 21 ? ' iron-references' : ''}`}>
          <div className="iron-chapter-heading">
            <span className="iron-chapter-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h2 id={`${anchor(index)}-title`} lang="en">{normalized(original.sections[index].heading)}</h2>
          </div>
          {(() => {
            const pictures = illustrations.filter(picture => picture.chapter === index);
            let from = 0;
            return [...pictures, null].map((picture, segment) => {
              const until = picture ? picture.after : section.paragraphs.length;
              const paragraphs = index === 20 && segment === 0
                ? [...section.paragraphs.slice(0, 25), closingQuote]
                : section.paragraphs.slice(from, until);
              from = until;
              return <div className="iron-segment" key={segment}>
                {paragraphs.length > 0 && <div className="iron-prose">
                  {bodyBlocks(paragraphs).map((lines, n) => <div className={lines.length > 1 ? 'iron-beats' : undefined} key={n}>
                    {lines.map((line, j) => <p key={j} className={index === 20 && line === closingQuote ? 'iron-quote-block' : isStatement(line) ? 'iron-statement' : undefined}
                      lang={isStatement(line) ? 'en' : undefined}>{emphasis(line)}</p>)}
                  </div>)}
                </div>}
                {picture && <figure className="iron-illustration">
                  <img src={`/assets/iron-heel/${picture.id}-1536.jpg`}
                    srcSet={`/assets/iron-heel/${picture.id}-768.jpg 768w, /assets/iron-heel/${picture.id}-1536.jpg 1536w`}
                    sizes="(max-width: 760px) calc(50vw - 24px), (max-width: 1280px) 43vw, 550px"
                    width={1536} height={1024} loading="lazy" decoding="async"
                    alt={tr(lang, 'Illustrated collage: ', 'Illustrierte Collage: ', 'Collage illustré : ', 'Collage ilustrado: ') + picture.caption}/>
                  <figcaption><span>{picture.caption}</span><a href={picture.href} target="_blank" rel="noopener noreferrer"
                    aria-label={tr(lang, 'Read more (opens a popup)', 'Mehr erfahren (öffnet ein Popup)', 'En savoir plus (ouvre une fenêtre popup)', 'Más información (abre una ventana emergente)')}>
                    {tr(lang, 'READ MORE', 'MEHR ERFAHREN', 'EN SAVOIR PLUS', 'MÁS INFORMACIÓN')} ↗</a></figcaption>
                </figure>}
              </div>;
            });
          })()}
          {index === 6 && <div className="iron-related">
            <Link className="textlink" href={languageHref('/news/the-flood', lang)}>THE FLOOD ↗</Link>
            <Link className="textlink" href={languageHref('/releases/no-bottom-no-top', lang)}>NO BOTTOM - NO TOP ↗</Link>
          </div>}
          {index === 11 && <div className="iron-related">
            <Link className="textlink" href={languageHref('/releases/les-enfants-sauvages', lang)}>LES ENFANTS SAUVAGES ↗</Link>
          </div>}
        </section>
      ))}
      <footer className="iron-closing">
        <p>© 2026 SABOTAGE QCQC?</p>
        <div className="iron-related">
          <a className="textlink" href="#iron-top">THE IRON HEEL ↑</a>
          <Link className="textlink" href={languageHref('/manifesto', lang)}>MANIFESTO ↗</Link>
          <Link className="textlink" href={languageHref('/archive/history', lang)}>HISTORY ↗</Link>
        </div>
      </footer>
    </main>
  </>;
}
