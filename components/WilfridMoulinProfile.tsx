import {languageHref, tr, type Language} from '../lib/language';

// Biography: The Cow Artworks, artist profile; band credits: existing release archive.
export default function WilfridMoulinProfile({lang, heading = true}: {lang: Language; heading?: boolean}) {
  return <div className="wilfrid-profile">
    {heading && <h2>WILFRID MOULIN · {tr(lang, 'PHOTOGRAPHY', 'FOTOGRAFIE', 'PHOTOGRAPHIE', 'FOTOGRAFÍA')}</h2>}
    <p>{tr(lang,
      'Wilfrid Moulin grew up in France, the USA and South Africa. He studied archaeology and art history at the Sorbonne, began his photography career in Paris and settled in South Africa in 1997.',
      'Wilfrid Moulin wuchs in Frankreich, den USA und Südafrika auf. Er studierte Archäologie und Kunstgeschichte an der Sorbonne, begann seine Fotografie-Laufbahn in Paris und ließ sich 1997 in Südafrika nieder.',
      'Wilfrid Moulin a grandi en France, aux États-Unis et en Afrique du Sud. Il a étudié l’archéologie et l’histoire de l’art à la Sorbonne, commencé sa carrière photographique à Paris et s’est installé en Afrique du Sud en 1997.',
      'Wilfrid Moulin creció en Francia, Estados Unidos y Sudáfrica. Estudió arqueología e historia del arte en la Sorbona, inició su carrera fotográfica en París y se estableció en Sudáfrica en 1997.')}</p>
    <p>{tr(lang,
      'His photography forms part of SABOTAGE’s visual history, with credits on ANNORLUNDA, LES ENFANTS SAUVAGES and SEXPLOITATION CINEMA. The photographs for LES ENFANTS SAUVAGES were taken with him in Paris. Halvor Bodin designed the covers of ANNORLUNDA and LES ENFANTS SAUVAGES.',
      'Seine Fotografie gehört zur visuellen Geschichte von SABOTAGE: Er ist auf ANNORLUNDA, LES ENFANTS SAUVAGES und SEXPLOITATION CINEMA als Fotograf genannt. Die Fotos zu LES ENFANTS SAUVAGES entstanden mit ihm in Paris. Halvor Bodin gestaltete die Cover von ANNORLUNDA und LES ENFANTS SAUVAGES.',
      'Ses photographies font partie de l’histoire visuelle de SABOTAGE : il est crédité sur ANNORLUNDA, LES ENFANTS SAUVAGES et SEXPLOITATION CINEMA. Les photos de LES ENFANTS SAUVAGES ont été prises avec lui à Paris. Halvor Bodin a conçu les pochettes d’ANNORLUNDA et de LES ENFANTS SAUVAGES.',
      'Sus fotografías forman parte de la historia visual de SABOTAGE: figura en los créditos de ANNORLUNDA, LES ENFANTS SAUVAGES y SEXPLOITATION CINEMA. Las fotos de LES ENFANTS SAUVAGES se tomaron con él en París. Halvor Bodin diseñó las portadas de ANNORLUNDA y LES ENFANTS SAUVAGES.')}</p>
    <p><a className="textlink" href="https://thecowartworks.com/artists/" target="_blank" rel="noopener noreferrer">{tr(lang, 'Biography · The Cow Artworks', 'Biografie · The Cow Artworks', 'Biographie · The Cow Artworks', 'Biografía · The Cow Artworks')} ↗</a></p>
    <p><a className="textlink" href="https://thecowartworks.com/product-category/wilfrid-moulin/" target="_blank" rel="noopener noreferrer">{tr(lang, 'Photographic works', 'Fotografische Arbeiten', 'Œuvres photographiques', 'Obras fotográficas')} ↗</a></p>
    <p><a className="textlink" href={languageHref('/kosmos#wilfrid-moulin', lang)}>{tr(lang, 'Connections in KOSMOS', 'Verbindungen im KOSMOS', 'Connexions dans KOSMOS', 'Conexiones en KOSMOS')} →</a></p>
  </div>;
}
