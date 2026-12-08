import en from './en.json';
import nl from './nl.json';
import fr from './fr.json';
import site from '../data/site.json';

export const languages = ['en', 'nl', 'fr'] as const;
export type Lang = (typeof languages)[number];
export type Dict = typeof en;

const dictionaries = { en, nl, fr } as unknown as Record<Lang, Dict>;

export const getStaticPaths = () =>
  languages.map((lang) => ({ params: { lang: lang === 'en' ? undefined : lang } }));

export function useLang(param: string | undefined) {
  const lang = (param ?? 'en') as Lang;
  return { lang, t: dictionaries[lang] };
}

/** Same page in another language: path('nl', 'services') -> /nl/services/ */
export const path = (lang: Lang, page = '') =>
  `/${lang === 'en' ? '' : `${lang}/`}${page ? `${page}/` : ''}`;

export const whatsappUrl = (message: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

/** Replaces {email}, {address}, … with the values from site.json. */
export const fill = (text: string) =>
  text.replace(/\{(\w+)\}/g, (match, key) => (site as Record<string, string>)[key] ?? match);
