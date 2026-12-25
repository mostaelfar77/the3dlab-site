import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useStore } from '../lib/store';
import { SITE } from '../config';
import type { Mood } from '../lib/kubo';
import { Kinetic, SectionHead, useReveal } from '../components/Kinetic';
import { WhatsAppButton, LinkButton } from '../components/Buttons';
import { IsoCube } from '../components/IsoCube';
import { QuoteForm } from '../components/QuoteForm';
import { Steps, Filament, Faq, ExplodedSection, BuildScene, Doors } from '../sections/HomeSections';
import { Hero } from '../sections/Hero';
import { Season } from '../sections/HomeSections';
import { Playground } from '../sections/Playground';
import './Pages.css';

function PageHero({ title, lead, mood = 'idle', children }: { title: string; lead: string; mood?: Mood; children?: ReactNode }) {
  const { t } = useStore();
  return (
    <section className="ph" data-kubo="hi">
      <div className="wrap ph-grid">
        <div className="ph-copy">
          <Kinetic as="h1" text={title} className="display-xl" immediate delay={0.25} />
          <p className="lead" data-reveal="350">{lead}</p>
          <div className="ph-ctas" data-reveal="450">{children ?? <><WhatsAppButton /><LinkButton to="/quote">{t.ui.getPrice}</LinkButton></>}</div>
        </div>
        <div className="ph-art" aria-hidden="true" data-reveal="200"><IsoCube size={300} mood={mood} /></div>
      </div>
    </section>
  );
}

function Jobs({ title, items }: { title: string; items: readonly { t: string; d: string }[] }) {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={title} />
        <div className="jobs">
          {items.map((j, i) => (
            <article className="job card" key={j.t} data-reveal={i * 80}>
              <span className="job-i" aria-hidden="true"><IsoCube size={56} curl={false} layers={5} /></span>
              <h3 className="h2">{j.t}</h3>
              <p>{j.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function QuoteBlock({ type }: { type: 'student' | 'personal' | 'part' | 'business' | 'kit' }) {
  const { t } = useStore();
  return (
    <section className="section" id="quote" data-kubo="faq" data-kubo-mood="focus">
      <div className="wrap qb">
        <div><SectionHead title={t.quote.title} lead={t.quote.lead} /><p className="small qb-lic" data-reveal="200">{t.quote.license}</p></div>
        <QuoteForm defaultType={type} />
      </div>
    </section>
  );
}

/* ---------------- Home ---------------- */
export function Home() {
  const { lang } = useStore();
  useReveal([lang]);
  return (<>
    <Hero />
    <Season />
    <Doors />
    <BuildScene />
    <Filament />
    <Steps />
    <ExplodedSection />
    <Playground />
    <Faq />
  </>);
}

/* ---------------- Students ---------------- */
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() - n); return x; }
function Deadline() {
  const { t, lang } = useStore();
  const p = t.pages.students;
  const [date, setDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 21); return d.toISOString().slice(0, 10); });
  const fmt = (d: Date) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const disc = useMemo(() => new Date(date + 'T12:00:00'), [date]);
  const ideal = addDays(disc, 10), latest = addDays(disc, 5);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const late = latest < today;
  return (
    <section className="section dl" data-kubo="steps">
      <div className="wrap dl-grid">
        <SectionHead title={p.deadlineTitle} lead={p.deadlineLead} />
        <div className="dl-card card" data-reveal="150">
          <label className="dl-field"><span>{p.discussion}</span><input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
          <div className="dl-out">
            <span className="small">{p.sendBy}</span>
            <div className="dl-row"><b className="dl-tag is-ideal">{p.ideal}</b><span>{fmt(ideal)}</span></div>
            <div className={`dl-row${late ? ' is-late' : ''}`}><b className="dl-tag">{p.latest}</b><span>{fmt(latest)}</span></div>
          </div>
          <p className="small">{p.deadlineNote}</p>
          <WhatsAppButton message={`${t.quote.msg.head}\n${p.discussion}: ${date}\n${t.quote.msg.end}`} />
        </div>
      </div>
    </section>
  );
}
export function Students() {
  const { t, lang } = useStore(); const p = t.pages.students;
  useReveal([lang]);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="focus" />
    <Season />
    <Jobs title={p.jobsTitle} items={p.jobs} />
    <Deadline />
    <section className="section" data-kubo="faq" data-kubo-mood="smug">
      <div className="wrap">
        <SectionHead title={p.tipsTitle} />
        <div className="tips">{p.tips.map((tp, i) => (<div className="tip" key={tp.t} data-reveal={i * 80}><span className="tip-n ltr layered">{i + 1}</span><b>{tp.t}</b><p>{tp.d}</p></div>))}</div>
      </div>
    </section>
    <ExplodedSection />
    <QuoteBlock type="student" />
  </>);
}

/* ---------------- Individuals ---------------- */
export function Individuals() {
  const { t, lang } = useStore(); const p = t.pages.individuals;
  useReveal([lang]);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="wink" />
    <Jobs title={p.jobsTitle} items={p.jobs} />
    <section className="section handy" data-kubo="steps" data-kubo-mood="wink">
      <div className="wrap">
        <SectionHead title={p.handyTitle} />
        <ol className="handy-list">{p.handy.map((h, i) => (<li key={h.t} data-reveal={i * 90}><span className="handy-n ltr">{i + 1}</span><b className="h2">{h.t}</b><p>{h.d}</p></li>))}</ol>
        <div className="handy-links" data-reveal="200">
          {[['MakerWorld', 'https://makerworld.com'], ['Printables', 'https://www.printables.com'], ['Thingiverse', 'https://www.thingiverse.com']].map(([n, u]) => (
            <a key={n} className="pill" href={u} target="_blank" rel="noopener">{n}</a>
          ))}
        </div>
      </div>
    </section>
    <Filament />
    <Playground />
    <QuoteBlock type="personal" />
  </>);
}

/* ---------------- Business ---------------- */
export function Business() {
  const { t, lang } = useStore(); const p = t.pages.business;
  useReveal([lang]);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="smug" />
    <Jobs title={p.jobsTitle} items={p.jobs} />
    <section className="section" data-kubo="steps">
      <div className="wrap">
        <SectionHead title={p.whyTitle} />
        <div className="why">{p.why.map((w, i) => (<div key={w.t} className="why-i" data-reveal={i * 90}><IsoCube size={64} mood={(['focus', 'wink', 'wow'] as const)[i]} /><b className="h2">{w.t}</b><p>{w.d}</p></div>))}</div>
      </div>
    </section>
    <BuildScene />
    <QuoteBlock type="business" />
  </>);
}

/* ---------------- Collectors ---------------- */
function KitCard() {
  // An original kit-card illustration: a generic car's parts on a sprue frame.
  return (
    <svg viewBox="0 0 420 280" className="kit-svg" role="img" aria-label="Kit Card">
      <rect x="6" y="6" width="408" height="268" rx="18" fill="none" stroke="var(--orange)" strokeWidth="6" />
      <g stroke="var(--orange)" strokeWidth="4" strokeLinecap="round"><path d="M6 140 H414 M210 6 V274 M110 6 V140 M310 140 V274" /></g>
      <g fill="var(--orange)">
        <path d="M40 110 q8 -38 50 -42 l44 -24 h56 l26 24 q30 4 34 24 v18 h-210 z" transform="translate(-6 0) scale(.82) translate(14 10)" />
        <rect x="246" y="40" width="130" height="62" rx="10" />
        <circle cx="270" cy="200" r="26" /><circle cx="350" cy="200" r="26" />
        <circle cx="70" cy="208" r="26" /><circle cx="150" cy="208" r="26" />
      </g>
      <g fill="var(--yellow)"><circle cx="270" cy="200" r="10" /><circle cx="350" cy="200" r="10" /><circle cx="70" cy="208" r="10" /><circle cx="150" cy="208" r="10" /><rect x="262" y="52" width="40" height="20" rx="4" /><rect x="318" y="52" width="40" height="20" rx="4" /></g>
      <g fill="var(--ink-muted)" fontFamily="var(--mono)" fontSize="11"><text x="20" y="262">A1</text><text x="222" y="130">A2</text><text x="222" y="262">B1</text><text x="322" y="262">B2</text></g>
    </svg>
  );
}
function LineArt({ k }: { k: string }) {
  // Small original drawings, one per line, in brand colours.
  const O = 'var(--orange)', Y = 'var(--yellow)', I = 'var(--ink)';
  switch (k) {
    case 'kit': return (<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="4" y="4" width="112" height="82" rx="8" fill="none" stroke={O} strokeWidth="4" /><path d="M4 45H116M60 4V86" stroke={O} strokeWidth="3" /><path d="M14 36q3-12 16-13l12-7h16l8 7q9 1 10 7v6H14z" fill={O} /><circle cx="78" cy="66" r="8" fill={O} /><circle cx="100" cy="66" r="8" fill={O} /><circle cx="78" cy="66" r="3" fill={Y} /><circle cx="100" cy="66" r="3" fill={Y} /></svg>);
    case 'buddy': return <IsoCube size={96} mood="wink" />;
    case 'key': return (<svg viewBox="0 0 120 90" aria-hidden="true"><circle cx="26" cy="26" r="14" fill="none" stroke={I} strokeWidth="4" /><rect x="36" y="22" width="70" height="46" rx="10" fill={O} transform="rotate(12 36 22)" /><path d="M58 40l26 6-4 18-26-6z" fill={Y} transform="rotate(12 36 22)" /><circle cx="50" cy="32" r="4" fill="var(--bg)" /></svg>);
    case 'fan': return (<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="30" y="72" width="60" height="10" rx="3" fill={I} /><path d="M60 8l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill={Y} stroke={O} strokeWidth="3" strokeLinejoin="round" /></svg>);
    case 'drop': return (<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 14h64l18 31-18 31H20z" fill={O} /><circle cx="86" cy="45" r="5" fill="var(--bg)" /><text x="50" y="52" textAnchor="middle" fontFamily="var(--mono)" fontWeight="600" fontSize="17" fill="var(--on-accent)">01/25</text></svg>);
    default: return (<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M50 52l20-20M44 40l-10 10a12 12 0 0 0 17 17l10-10M76 50l10-10a12 12 0 0 0-17-17l-10 10" fill="none" stroke={O} strokeWidth="6" strokeLinecap="round" /></svg>);
  }
}
export function Collectors() {
  const { t, lang } = useStore(); const p = t.pages.collectors;
  useReveal([lang]);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="wow">
      <WhatsAppButton label={p.order} message={`${t.quote.msg.head}`} />
      <a className="btn btn-ghost" href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener"><span className="btn-label">{p.follow}</span></a>
    </PageHero>
    <section className="section" data-kubo="filament" data-kubo-mood="wink" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="shop-grid">
          {p.lines.map((l, i) => (
            <article key={l.k} className={`shop-card card shop-${l.k}`} data-reveal={(i % 3) * 80}>
              <div className="shop-art" aria-hidden="true"><LineArt k={l.k} /></div>
              <span className={`shop-status${l.k === 'kit' ? ' is-soon' : ''}`}>{l.s}</span>
              <h3 className="h2">{l.t}</h3>
              <p>{l.d}</p>
              {l.k === 'drop'
                ? <a className="btn btn-ghost btn-sm" href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener"><span className="btn-label">{p.follow}</span></a>
                : <WhatsAppButton size="sm" variant={l.k === 'kit' ? 'ghost' : 'primary'} label={l.k === 'any' ? p.link : l.k === 'kit' ? p.waitlist : p.order} message={l.k === 'kit' ? p.waMsg : l.wa} />}
            </article>
          ))}
        </div>
        <p className="shop-custom lead" data-reveal>{p.custom}</p>
      </div>
    </section>
    <section className="section kit" data-kubo="exploded" data-kubo-mood="wow">
      <div className="wrap"><SectionHead title={p.kitTitle} /></div>
      <div className="wrap kit-grid" style={{ marginTop: 40 }}>
        <div className="kit-art card" data-reveal data-cursor="dim" data-dim="A5 card · 148 × 210 mm"><KitCard /></div>
        <ol className="kit-how">{p.how.map((h, i) => (<li key={h.t} data-reveal={i * 100}><span className="kit-n ltr layered">{i + 1}</span><div><b className="h2">{h.t}</b><p>{h.d}</p></div></li>))}</ol>
      </div>
      <div className="wrap"><p className="kit-soon lead" data-reveal>{p.soon}</p></div>
    </section>
    <QuoteBlock type="kit" />
  </>);
}

/* ---------------- Work ---------------- */
const WORK = [
  { k: 'student', t: { en: 'Robot chassis', ar: 'شاسيه روبوت' }, m: 'PETG', s: '220 × 160 mm' },
  { k: 'student', t: { en: 'Sensor enclosure', ar: 'علبة حساسات' }, m: 'PETG', s: '96 × 64 × 40 mm' },
  { k: 'student', t: { en: 'Site model, 1:500', ar: 'ماكيت موقع ١:٥٠٠' }, m: 'PLA', s: '250 × 250 mm' },
  { k: 'student', t: { en: 'Planetary gearbox', ar: 'جيربوكس كوكبي' }, m: 'PETG', s: 'Ø 80 mm' },
  { k: 'personal', t: { en: 'Name keychain, 4 colours', ar: 'ميدالية باسم، ٤ ألوان' }, m: 'PLA', s: '60 × 22 mm' },
  { k: 'personal', t: { en: 'Replacement dishwasher clip', ar: 'كليب غسالة أطباق' }, m: 'PETG', s: '34 mm' },
  { k: 'personal', t: { en: 'Headphone stand', ar: 'حامل سماعة' }, m: 'PLA', s: '240 mm tall' },
  { k: 'personal', t: { en: 'Flexible phone case', ar: 'جراب موبايل مرن' }, m: 'TPU', s: '160 × 78 mm' },
  { k: 'business', t: { en: 'Product prototype, 3 versions', ar: 'نموذج منتج، ٣ نسخ' }, m: 'PLA', s: '140 mm' },
  { k: 'business', t: { en: 'Branded display stand', ar: 'ستاند عرض بالبراند' }, m: 'PLA', s: '180 × 120 mm' },
  { k: 'business', t: { en: 'Assembly jig', ar: 'تثبيتة تجميع' }, m: 'ABS', s: '200 × 90 mm' },
  { k: 'business', t: { en: 'Outdoor sign letters', ar: 'حروف لافتة خارجية' }, m: 'ASA', s: '120 mm each' },
] as const;
export function Work() {
  const { t, lang } = useStore(); const p = t.pages.work;
  const [f, setF] = useState<'all' | 'student' | 'personal' | 'business'>('all');
  useReveal([lang, f]);
  const items = WORK.filter(w => f === 'all' || w.k === f);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="smug" />
    <section className="section" data-kubo="filament">
      <div className="wrap">
        <div className="work-filters" role="group" aria-label={p.title}>
          {(['all', 'student', 'personal', 'business'] as const).map(k => (
            <button key={k} aria-pressed={f === k} className={`fil-tab${f === k ? ' is-on' : ''}`} onClick={() => setF(k)}>{p.filters[k]}</button>
          ))}
        </div>
        <div className="work-grid">
          {items.map((w, i) => (
            <article key={w.t.en} className="work-card card" data-reveal={(i % 4) * 70} data-cursor="dim" data-dim={w.s}>
              <div className="work-art" aria-hidden="true"><IsoCube size={110} curl={i % 3 === 0} mood={i % 4 === 1 ? 'wink' : null} /></div>
              <div className="work-meta"><span className="work-m">{w.m}</span><span className="mono ltr">{w.s}</span></div>
              <h3 className="h2">{w.t[lang]}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  </>);
}

/* ---------------- The lab ---------------- */
export function Lab() {
  const { t, lang } = useStore(); const p = t.pages.lab;
  useReveal([lang]);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="focus" />
    <section className="section" data-kubo="faq" data-kubo-mood="focus">
      <div className="wrap lab-grid">
        <div><SectionHead title={p.machine} lead={p.machineName} /></div>
        <dl className="specs">{p.specs.map(([k, v], i) => (<div key={k} data-reveal={i * 50}><dt>{k}</dt><dd className="mono">{v}</dd></div>))}</dl>
      </div>
    </section>
    <BuildScene />
    <Filament />
    <section className="section" data-kubo="steps">
      <div className="wrap">
        <SectionHead title={p.processTitle} />
        <ol className="steps-list lab-process">{p.process.map((s, i) => (<li key={s.t} data-reveal={i * 100}><span className="steps-n ltr layered">{i + 1}</span><b className="h2">{s.t}</b><p>{s.d}</p></li>))}</ol>
        <p className="lab-secret small" data-reveal>{p.secret}</p>
      </div>
    </section>
  </>);
}

/* ---------------- Quote ---------------- */
export function Quote() {
  const { t, lang } = useStore();
  useReveal([lang]);
  return (<>
    <section className="ph ph-tight"><div className="wrap"><Kinetic as="h1" text={t.quote.title} className="display-xl" immediate delay={0.25} /><p className="lead" data-reveal="300">{t.quote.lead}</p></div></section>
    <section className="section" style={{ paddingTop: 0 }} data-kubo="faq" data-kubo-mood="focus"><div className="wrap qb"><div className="qb-side"><IsoCube size={200} mood="focus" /><p className="small">{t.quote.license}</p></div><QuoteForm /></div></section>
    <Steps />
  </>);
}

/* ---------------- Reject bin (secret) ---------------- */
export function RejectBin() {
  const { t, lang } = useStore(); const p = t.pages.reject;
  useReveal([lang]);
  useEffect(() => { try { localStorage.setItem('foundBin', '1'); } catch { /* */ } }, []);
  return (<>
    <PageHero title={p.title} lead={p.lead} mood="dizzy"><WhatsAppButton variant="ghost" label={lang === 'ar' ? 'قول لكوبو إنك لقيته' : 'Tell Kubo you found it'} message={lang === 'ar' ? 'لقيت صندوق الفشل.' : 'I found the reject bin.'} /></PageHero>
    <section className="section" data-kubo="playground" data-kubo-mood="smug">
      <div className="wrap rb">{p.items.map((r, i) => (<article key={r.t} className="rb-i card" data-reveal={i * 90} style={{ ['--tilt' as string]: `${(i % 2 ? 1 : -1) * (1 + i * 0.6)}deg` }}><span className="rb-n mono ltr">#{String(i + 1).padStart(3, '0')}</span><b className="h2">{r.t}</b><p>{r.d}</p></article>))}</div>
    </section>
  </>);
}

/* ---------------- 404 ---------------- */
export function NotFound() {
  const { t } = useStore(); const p = t.pages.notFound;
  return (<PageHero title={p.title} lead={p.lead} mood="wow"><LinkButton to="/" variant="primary">{t.ui.back}</LinkButton></PageHero>);
}

export { SITE };
