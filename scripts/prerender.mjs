// Runs after `vite build`: writes one finished HTML file per page and language, plus 404.html and sitemap.xml.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = 'dist', ssr = 'dist-ssr';
const { render, PAGES, ORIGIN, seoTags, businessJsonLd, localize } = await import(pathToFileURL(join(process.cwd(), ssr, 'entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');
for (const mark of ['<!--seo-->', '<!--app-->', '<!--head-->']) if (!template.includes(mark)) throw new Error(`index.html is missing ${mark}`);

const assets = readdirSync(join(dist, 'assets'));
const font = re => {
  const f = assets.find(a => re.test(a));
  if (!f) throw new Error(`Font not found: ${re}`);
  return `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`;
};
const fonts = {
  en: [font(/^geist-latin-wght-normal-.*\.woff2$/)],
  ar: [font(/^ibm-plex-sans-arabic-arabic-400-.*\.woff2$/), font(/^ibm-plex-sans-arabic-arabic-700-.*\.woff2$/)],
};
const jsonLd = `<script type="application/ld+json">${businessJsonLd()}</script>`;

function page(path, lang, file) {
  const app = render(localize(path, lang));
  if (!app.includes('<h1')) throw new Error(`No heading rendered for ${lang} ${path}`);
  const html = template
    .replace('<html lang="en" dir="ltr"', `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`)
    .replace('<!--seo-->', () => seoTags(path, lang))
    .replace('<!--head-->', () => [...fonts[lang], jsonLd].join('\n    '))
    .replace('<!--app-->', () => app);
  const out = join(dist, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

for (const lang of ['en', 'ar']) {
  for (const path of [...Object.keys(PAGES), '/reject-bin']) {
    const url = localize(path, lang);
    page(path, lang, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
  }
}
page('/404', 'en', '404.html');

const alt = (l, u) => `<xhtml:link rel="alternate" hreflang="${l}" href="${ORIGIN}${u}"/>`;
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(PAGES).flatMap(p => ['en', 'ar'].map(l => `  <url><loc>${ORIGIN}${localize(p, l)}</loc>${alt('en', localize(p, 'en'))}${alt('ar', localize(p, 'ar'))}</url>`)).join('\n')}
</urlset>
`);
rmSync(ssr, { recursive: true });
console.log(`Prerendered ${Object.keys(PAGES).length * 2} pages, the reject bin and 404.`);
process.exit(0);
