import {locales, tr, type Language} from './language';
export function displayDate(value: string | undefined, lang: Language) {
  if (!value) return '';
  if (/^\d{4}$/.test(value)) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(locales[lang], {dateStyle: 'medium', timeZone: 'UTC'}).format(date);
}
export function displayStatus(status: string | undefined, date: string | undefined, today: string, lang: Language) {
  if (date && date > today) return tr(lang, 'Announced', 'Angekündigt', 'Annoncé', 'Anunciado');
  if (status === 'available') return tr(lang, 'Available now', 'Jetzt erhältlich', 'Disponible', 'Disponible');
  if (status === 'announced') return tr(lang, 'Announced', 'Angekündigt', 'Annoncé', 'Anunciado');
  return tr(lang, 'Details to follow', 'Details folgen', 'Détails à venir', 'Detalles próximamente');
}
