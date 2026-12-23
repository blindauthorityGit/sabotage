import {newsSlug} from '../lib/detail-paths';
import {releaseStreaming} from '../lib/release-links';
import type {NewsItem} from '../lib/content';
import {languageHref} from '../lib/language';
import type {Language} from '../lib/language';
import {newsBody} from '../lib/news-copy';
import {translateText} from '../lib/translations';

export default function NewsBody({item, lang}: {item: NewsItem; lang: Language}) {
  const releaseKeys: Record<string, string[]> = {
    'sub-culture-records': ['annorlunda', 'les-enfants-sauvages'],
    'record-deals': ['annorlunda', 'les-enfants-sauvages'],
    goddess: ['goddess'], 'acoustic-costumes': ['acoustic-costumes'],
    'en-ordre': ['en-ordre'], 'the-flood': ['the-flood'], gone: ['gone'],
    schlager: ['schlager'], tumulte: ['tumulte'], 'sexploitation-cinema': ['sexploitation-cinema'],
  };
  const directReleases = releaseKeys[newsSlug(item)] ?? [];
  return <div className="news-body">{newsBody(item, lang).split('\n\n').map((paragraph, index) => {
    const link = item.links?.find(link => link.enabled && link.url === paragraph);
    if (link?.url) return <p key={index}><a href={link.url.startsWith('/') ? languageHref(link.url, lang) : link.url} target={link.url.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer">{translateText(lang, link.label)} ↗</a></p>;

    return <p key={index}>{paragraph.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((text, span) => {
      if (span % 2 === 0) return text;
      if (text.startsWith('**')) return <strong key={span}>{text.slice(2, -2)}</strong>;
      return <em key={span}>{text.slice(1, -1)}</em>;
    })}</p>;
  })}{directReleases.map(key => <section key={key} className="news-direct-links">
    <h3>{key.replace(/-/g, ' ').toUpperCase()}</h3>
    <p>{releaseStreaming[key]?.map((link, index) => <span key={link.url}>
      {index > 0 && ' · '}<a href={link.url} target="_blank" rel="noopener noreferrer">{translateText(lang, link.label)} ↗</a>
    </span>)}</p>
  </section>)}</div>;
}
