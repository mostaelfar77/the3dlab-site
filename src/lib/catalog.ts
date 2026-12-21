// Shop products and example prints. All images are rendered illustrations, labelled "Illustrative example" on the site,
// until real photos replace them (drop a photo in /public/img/ and point `img` at it, then set `photo: true`).

export type ProductKey = 'buddies' | 'football' | 'fan' | 'drop' | 'any' | 'kit';
export type Product = { k: ProductKey; img?: string; photo?: boolean; status: 'available' | 'insta' | 'link' | 'soon' };

// "Coming soon" stays last (plan, Phase 1 step 3).
export const PRODUCTS: Product[] = [
  { k: 'buddies', img: '/img/x/buddies.webp', status: 'available' },
  { k: 'football', img: '/img/x/footballkey.webp', status: 'available' },
  { k: 'fan', img: '/img/x/fan.webp', status: 'available' },
  { k: 'drop', img: '/img/x/drop.webp', status: 'insta' },
  { k: 'any', status: 'link' },
  { k: 'kit', img: '/img/x/kitcard.webp', status: 'soon' },
];

export type Field = 'mechatronics' | 'architecture' | 'product' | 'research' | 'gifts' | 'parts' | 'business';
export const FIELDS: Field[] = ['mechatronics', 'architecture', 'product', 'research', 'gifts', 'parts', 'business'];
export type Example = { id: string; f: Field[]; t: { en: string; ar: string }; m: string; s: string; img: string; photo?: boolean; type: 'student' | 'personal' | 'part' | 'business' };

export const EXAMPLES: Example[] = [
  { id: 'chassis', f: ['mechatronics'], t: { en: 'Robot chassis', ar: 'شاسيه روبوت' }, m: 'PETG', s: '220 × 160 mm', img: 'chassis', type: 'student' },
  { id: 'enclosure', f: ['mechatronics', 'research'], t: { en: 'Sensor enclosure', ar: 'علبة حساسات' }, m: 'PETG', s: '96 × 64 × 40 mm', img: 'enclosure', type: 'student' },
  { id: 'gearbox', f: ['mechatronics'], t: { en: 'Planetary gearbox', ar: 'جيربوكس كوكبي' }, m: 'PETG', s: 'Ø 92 mm', img: 'gearbox', type: 'student' },
  { id: 'site', f: ['architecture'], t: { en: 'Site model, 1:500', ar: 'ماكيت موقع ١:٥٠٠' }, m: 'PLA', s: '160 × 120 mm', img: 'site', type: 'student' },
  { id: 'facade', f: ['architecture'], t: { en: 'Facade study, 1:100', ar: 'دراسة واجهة ١:١٠٠' }, m: 'PLA', s: '150 × 110 mm', img: 'facade', type: 'student' },
  { id: 'prototype', f: ['product', 'business'], t: { en: 'Product prototype, 3 versions', ar: 'نموذج منتج، ٣ نسخ' }, m: 'PLA', s: '86 mm', img: 'prototype', type: 'business' },
  { id: 'stand', f: ['product', 'gifts'], t: { en: 'Headphone stand', ar: 'حامل سماعة' }, m: 'PLA', s: '240 mm tall', img: 'stand', type: 'personal' },
  { id: 'rack', f: ['research'], t: { en: 'Sample tube rack', ar: 'حامل أنابيب عينات' }, m: 'PETG', s: '120 × 60 mm', img: 'rack', type: 'student' },
  { id: 'bracket', f: ['research', 'mechatronics'], t: { en: 'Test-rig bracket', ar: 'كانة تثبيت لجهاز اختبار' }, m: 'PETG', s: '90 × 60 mm', img: 'bracket', type: 'student' },
  { id: 'keychain', f: ['gifts'], t: { en: 'Name keychain, 4 colours', ar: 'ميدالية باسم، ٤ ألوان' }, m: 'PLA', s: '84 × 30 mm', img: 'keychain', type: 'personal' },
  { id: 'clip', f: ['parts'], t: { en: 'Dishwasher rack clip', ar: 'كليب سبت غسالة أطباق' }, m: 'PETG', s: '28 × 38 mm', img: 'clip', type: 'part' },
  { id: 'knob', f: ['parts'], t: { en: 'Cooker knob', ar: 'زرار بوتاجاز' }, m: 'ABS', s: 'Ø 47 mm', img: 'knob', type: 'part' },
  { id: 'phonecase', f: ['parts', 'gifts'], t: { en: 'Flexible phone case', ar: 'جراب موبايل مرن' }, m: 'TPU', s: '160 × 78 mm', img: 'phonecase', type: 'personal' },
  { id: 'display', f: ['business'], t: { en: 'Branded display stand', ar: 'ستاند عرض بالبراند' }, m: 'PLA', s: '180 × 120 mm', img: 'display', type: 'business' },
  { id: 'jig', f: ['business'], t: { en: 'Assembly jig', ar: 'تثبيتة تجميع' }, m: 'ABS', s: '200 × 90 mm', img: 'jig', type: 'business' },
  { id: 'letters', f: ['business'], t: { en: 'Outdoor sign letters', ar: 'حروف لافتة خارجية' }, m: 'ASA', s: '120 mm each', img: 'letters', type: 'business' },
];
export const exImg = (e: Example) => (e.photo ? e.img : `/img/x/${e.img}.webp`);

// Old audience pages now open the examples with a field picked (plan, section 4 "Old links").
export const VIEWS = { students: 'mechatronics', individuals: 'gifts', business: 'business' } as const;
export type View = keyof typeof VIEWS;
