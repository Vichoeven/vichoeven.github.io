import type { APIRoute } from 'astro';
import { languages, path } from '../i18n';

const pages = ['', 'services', 'process', 'spec-builder', 'about', 'faq', 'contact', 'privacy', 'legal'];

export const GET: APIRoute = ({ site }) => {
  const url = (p: string) => new URL(p, site).href;
  const entries = pages.flatMap((page) =>
    languages.map((lang) => {
      const alternates = languages
        .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(path(l, page))}"/>`)
        .join('');
      return `<url><loc>${url(path(lang, page))}</loc>${alternates}</url>`;
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
