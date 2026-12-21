// After `vite build`: write one static HTML file per page with its own title, description and link-preview tags,
// so WhatsApp, Facebook and search engines see the right text without running JavaScript.
import fs from 'node:fs';
import { copy } from '../src/lib/copy.ts';

const SITE = 'https://www.the3dlabeg.com';
const pages = { '/': 'home', '/print': 'print', '/shop': 'shop', '/examples': 'examples' };
const base = fs.readFileSync('dist/index.html', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const [path, key] of Object.entries(pages)) {
  const [title, desc] = copy.en.meta[key];
  const url = SITE + (path === '/' ? '/' : path);
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="The3DLab" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
  const html = base.replace(/<!-- meta:start -->[\s\S]*?<!-- meta:end -->/, tags);
  if (html === base) throw new Error('meta markers missing in index.html');
  fs.writeFileSync(path === '/' ? 'dist/index.html' : `dist${path}.html`, html);
}
console.log('meta: wrote', Object.keys(pages).length, 'pages');
