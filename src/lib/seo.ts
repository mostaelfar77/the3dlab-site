import type { Lang } from './strings';
import { localize } from './route';
import { SITE } from '../config';

export const ORIGIN = 'https://www.the3dlabeg.com';
type Meta = { title: string; description: string };

// Search title, description and share image for every public page. The build writes these into the HTML;
// the app keeps them in step when a visitor moves between pages.
export const PAGES: Record<string, { og: string; en: Meta; ar: Meta }> = {
  '/': {
    og: 'home',
    en: { title: 'The3DLab | 3D printing in New Cairo. Precision, printed.', description: 'A 3D printing lab in New Cairo. Graduation projects, prototypes, gifts and parts, printed to ±0.1 mm in five materials and up to four colours. Send your file on WhatsApp.' },
    ar: { title: 'The3DLab | طباعة ثلاثية الأبعاد في القاهرة الجديدة', description: 'معمل طباعة ثلاثية الأبعاد في القاهرة الجديدة. مشاريع تخرج، نماذج أولية، هدايا وقطع غيار، بدقة ±٠٫١ ملّي، بخمس خامات ولحد أربع ألوان. ابعت ملفك على واتساب.' },
  },
  '/students': {
    og: 'students',
    en: { title: 'Graduation project 3D printing in Cairo | The3DLab', description: 'Mechatronics enclosures, robot chassis, gears and architecture models, printed in New Cairo at student rates. Average turnaround 2–3 days. Send your file on WhatsApp.' },
    ar: { title: 'طباعة ثلاثية الأبعاد لمشاريع التخرج | The3DLab', description: 'علب ميكاترونكس، شاسيه روبوت، تروس وماكيتات عمارة، بتتطبع في القاهرة الجديدة بأسعار الطلبة. متوسط التنفيذ ٢–٣ أيام. ابعت ملفك على واتساب.' },
  },
  '/individuals': {
    og: 'individuals',
    en: { title: 'Custom 3D printed gifts and replacement parts, Cairo | The3DLab', description: 'Gifts with a name on them, the clip that broke, the stand your desk needs. Send a 3D file or a MakerWorld link and we print it in New Cairo.' },
    ar: { title: 'هدايا وقطع غيار بالطباعة ثلاثية الأبعاد | The3DLab', description: 'هدايا عليها اسم، الكليب اللي اتكسر، الحامل اللي مكتبك محتاجه. ابعت ملف أو لينك من MakerWorld ونطبعهولك في القاهرة الجديدة.' },
  },
  '/business': {
    og: 'business',
    en: { title: 'Prototypes and small-batch 3D printing in Cairo | The3DLab', description: 'Prototypes, branded items, jigs and small batches in PLA, PETG, TPU, ABS and ASA, up to four colours in one print. Rated ±0.1 mm. New Cairo.' },
    ar: { title: 'نماذج أولية وكميات صغيرة للشركات | The3DLab', description: 'نماذج أولية، منتجات بالبراند، تثبيتات وكميات صغيرة بـ PLA وPETG وTPU وABS وASA، ولحد ٤ ألوان في نفس القطعة. القاهرة الجديدة.' },
  },
  '/shop': {
    og: 'shop',
    en: { title: 'Shop the lab: Shelf Buddies, keychains, fan pieces | The3DLab', description: 'Shelf Buddies, football keychains that double as a phone stand, fan pieces and limited drops, printed to order in New Cairo. Order on WhatsApp.' },
    ar: { title: 'محل المعمل: Shelf Buddies وميداليات وقطع عرض | The3DLab', description: 'رفقا للمكتب والرف، ميداليات كورة بتقف كحامل موبايل، وقطع عرض، بتتطبع حسب الطلب في القاهرة الجديدة. اطلب على واتساب.' },
  },
  '/work': {
    og: 'work',
    en: { title: 'What we 3D print: parts, models and gifts | The3DLab', description: 'The kinds of parts The3DLab prints in New Cairo: robot chassis, site models, enclosures, keychains, replacement clips, prototypes and jigs.' },
    ar: { title: 'بنطبع إيه: قطع وماكيتات وهدايا | The3DLab', description: 'أنواع القطع اللي بنطبعها في القاهرة الجديدة: شاسيه روبوت، ماكيتات مواقع، علب، ميداليات، كليبات بديلة، نماذج أولية وتثبيتات.' },
  },
  '/lab': {
    og: 'lab',
    en: { title: 'The lab: printer, materials and specs | The3DLab', description: 'Elegoo Centauri Carbon 2 with Canvas. Build volume 256 × 256 × 256 mm, rated ±0.1 mm, 0.1–0.4 mm layers, up to four colours. PLA, PETG, TPU, ABS, ASA.' },
    ar: { title: 'المعمل: الطابعة والخامات والمواصفات | The3DLab', description: 'Elegoo Centauri Carbon 2 مع Canvas. مساحة طباعة ٢٥٦ × ٢٥٦ × ٢٥٦ ملّي، دقة ±٠٫١ ملّي، ولحد ٤ ألوان. PLA وPETG وTPU وABS وASA.' },
  },
  '/quote': {
    og: 'quote',
    en: { title: 'Get a 3D printing price in Cairo | The3DLab', description: 'Tell us what you’re printing and send it on WhatsApp. You get a price, a print time and a pickup date before you pay. STL, 3MF, OBJ, STEP or a model link.' },
    ar: { title: 'اعرف سعر الطباعة ثلاثية الأبعاد | The3DLab', description: 'قولنا هتطبع إيه وابعته على واتساب. هتعرف السعر ووقت الطباعة وميعاد الاستلام قبل ما تدفع. STL أو 3MF أو OBJ أو STEP أو لينك موديل.' },
  },
};

const HIDDEN: Record<string, { en: string; ar: string }> = {
  '/reject-bin': { en: 'The reject bin | The3DLab', ar: 'صندوق الفشل | The3DLab' },
  '/404': { en: 'Layer not found | The3DLab', ar: 'الطبقة مش موجودة | The3DLab' },
};

export function seoFor(rawPath: string, lang: Lang) {
  const path = rawPath === '/collectors' ? '/shop' : rawPath;
  const page = PAGES[path];
  if (!page) return { index: false as const, title: (HIDDEN[path] ?? HIDDEN['/404'])[lang], description: PAGES['/'][lang].description, image: `${ORIGIN}/og/home-${lang}.png` };
  return {
    index: true as const, ...page[lang],
    image: `${ORIGIN}/og/${page.og}-${lang}.png`,
    canonical: ORIGIN + localize(path, lang),
    alternates: { en: ORIGIN + localize(path, 'en'), ar: ORIGIN + localize(path, 'ar'), 'x-default': ORIGIN + localize(path, 'en') },
  };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function seoTags(path: string, lang: Lang): string {
  const m = seoFor(path, lang);
  const tag = (attr: string, k: string, v: string) => `<meta ${attr}="${k}" content="${esc(v)}" data-seo />`;
  const out = [`<title>${esc(m.title)}</title>`, tag('name', 'description', m.description)];
  if (m.index) {
    out.push(`<link rel="canonical" href="${m.canonical}" data-seo />`);
    for (const [l, u] of Object.entries(m.alternates)) out.push(`<link rel="alternate" hreflang="${l}" href="${u}" data-seo />`);
    out.push(tag('property', 'og:url', m.canonical));
  } else out.push(tag('name', 'robots', 'noindex'));
  out.push(
    tag('property', 'og:title', m.title), tag('property', 'og:description', m.description), tag('property', 'og:image', m.image),
    tag('property', 'og:image:alt', m.title), tag('property', 'og:locale', lang === 'ar' ? 'ar_EG' : 'en_GB'),
  );
  return out.join('\n    ');
}

// Rewrites the same tags in the live page after a client-side move.
export function applySeo(path: string, lang: Lang) {
  document.title = seoFor(path, lang).title;
  document.head.querySelectorAll('[data-seo]').forEach(e => e.remove());
  const box = document.createElement('template');
  box.innerHTML = seoTags(path, lang);
  box.content.querySelector('title')?.remove();
  document.head.append(box.content);
}

export function businessJsonLd(): string {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${ORIGIN}/#business`,
    name: SITE.name, url: ORIGIN, logo: `${ORIGIN}/favicon.svg`, image: `${ORIGIN}/og/home-en.png`,
    description: PAGES['/'].en.description, slogan: 'Precision, printed.',
    telephone: `+${SITE.whatsapp}`, email: SITE.email,
    address: { '@type': 'PostalAddress', addressLocality: 'New Cairo', addressRegion: 'Cairo', addressCountry: 'EG' },
    areaServed: { '@type': 'City', name: 'Cairo' },
    paymentAccepted: 'InstaPay, Vodafone Cash, bank transfer, cash',
    sameAs: [`https://www.instagram.com/${SITE.instagram}`],
  }).replace(/</g, '\\u003c');
}
