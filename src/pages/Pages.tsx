import { lazy, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { SITE } from '../config';
import { PRODUCTS, EXAMPLES, FIELDS, VIEWS, exImg, type Field, type Product, type Example, type View, type ProductKey } from '../lib/catalog';
import { track } from '../lib/track';
import { isPhone } from '../lib/device';
import { LinkButton } from '../components/Buttons';
import { TLink } from '../components/Transition';
import { IsoCube } from '../components/IsoCube';
import { Lazy3D } from '../components/Lazy3D';
import { QuoteForm, type TypeKey } from '../components/QuoteForm';
import { Steps, Faq, Filament, WatchPrint, SeasonNote } from '../sections/HomeSections';
import './Pages.css';

const HeroCube = lazy(() => import('../three/HeroCube'));

/* Title and description per page (the build also writes them into static HTML for link previews) */
function useMeta(k: 'home' | 'print' | 'shop' | 'examples' | 'notFound') {
  const { c, lang } = useStore();
  useEffect(() => {
    const [title, desc] = c.meta[k];
    document.title = title;
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
  }, [c, k, lang]);
}

/* ---------------- Cards ---------------- */
function Ill() { const { c } = useStore(); return <span className="tag-ill">{c.illustrative}</span>; }

function ProductCard({ p }: { p: Product }) {
  const { c } = useStore();
  const [name, desc] = c.products[p.k];
  const status = { available: c.shop.available, insta: c.shop.onInsta, link: c.shop.sendLink, soon: c.shop.soon }[p.status];
  return (
    <article className={`pc card${p.status === 'soon' ? ' is-soon' : ''}`}>
      <div className="pc-img">
        {p.img ? <><img src={p.img} alt="" loading="lazy" width={800} height={600} />{!p.photo && <Ill />}</>
          : <div className="pc-link" aria-hidden="true"><svg viewBox="0 0 120 90"><path d="M50 52l20-20M44 40l-10 10a12 12 0 0 0 17 17l10-10M76 50l10-10a12 12 0 0 0-17-17l-10 10" fill="none" stroke="var(--orange)" strokeWidth="6" strokeLinecap="round" /></svg></div>}
      </div>
      <div className="pc-body">
        <span className={`pc-status is-${p.status}`}>{status}</span>
        <h3 className="h2">{name}</h3>
        <p>{desc}</p>
        <div className="pc-cta">
          {p.status === 'insta'
            ? <a className="btn btn-ghost btn-sm" href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" onClick={() => track('open', p.k)}><span className="btn-label">{c.shop.follow}</span></a>
            : <LinkButton size="sm" variant={p.status === 'soon' ? 'ghost' : 'primary'} to={`/print?item=${p.k}`} onClick={() => track('open', p.k)}>
                {p.status === 'soon' ? c.shop.waitlist : p.status === 'link' ? c.shop.sendLink : c.shop.ask}
              </LinkButton>}
        </div>
      </div>
    </article>
  );
}

function ExampleCard({ e }: { e: Example }) {
  const { c, lang } = useStore();
  return (
    <article className="ec card">
      <div className="ec-img"><img src={exImg(e)} alt="" loading="lazy" width={800} height={600} />{!e.photo && <Ill />}</div>
      <div className="ec-body">
        <div className="ec-meta"><span className="ec-m">{e.m}</span><span className="mono ltr">{e.s}</span></div>
        <h3 className="h2">{e.t[lang]}</h3>
        <TLink to={`/print?ex=${e.id}`} className="ec-link" onClick={() => track('open', e.id)}>{c.ex.order}</TLink>
      </div>
    </article>
  );
}

function FieldFilter({ value, onChange, withAll = true }: { value: Field | 'all'; onChange: (f: Field | 'all') => void; withAll?: boolean }) {
  const { c } = useStore();
  return (
    <div className="chips row-scroll" role="group" aria-label={c.ex.title}>
      {withAll && <button className="chip" aria-pressed={value === 'all'} onClick={() => onChange('all')}>{c.ex.all}</button>}
      {FIELDS.map(f => <button key={f} className="chip" aria-pressed={value === f} onClick={() => onChange(f)}>{c.ex.filters[f]}</button>)}
    </div>
  );
}

/* ---------------- Home ---------------- */
export function Home() {
  const { c } = useStore();
  const [f, setF] = useState<Field>('mechatronics');
  useMeta('home');
  useEffect(() => { track('visit'); }, []);
  const examples = EXAMPLES.filter(e => e.f.includes(f)).slice(0, 4);
  return (<>
    <section className="hh">
      <div className="wrap hh-grid">
        <div className="hh-copy">
          <div className="hh-titlerow">
            <h1 className="display-xl">{c.hero.title}</h1>
            <span className="hh-mini" aria-hidden="true"><IsoCube size={64} mood="wink" /></span>
          </div>
          <p className="lead">{c.hero.lead}</p>
          <div className="hh-card card">
            <h2 className="h2">{c.hero.cardTitle}</h2>
            <p>{c.hero.cardText}</p>
            <div className="hh-ctas">
              <LinkButton to="/print" variant="primary" onClick={() => track('open', 'hero')}>{c.hero.cardCta}</LinkButton>
              <LinkButton to="/shop">{c.hero.shopCta}</LinkButton>
            </div>
          </div>
          <p className="hh-specs small">{c.hero.specs}</p>
          <SeasonNote />
        </div>
        {!isPhone && (
          <div className="hh-stage" aria-hidden="true">
            <Lazy3D className="hh-canvas" fallback={<div className="hh-fallback"><IsoCube size={280} mood="idle" /></div>}>
              <HeroCube awake />
            </Lazy3D>
          </div>
        )}
      </div>
    </section>

    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <div><h2 className="display-l">{c.home.shopTitle}</h2><p className="lead">{c.home.shopLead}</p></div>
          <TLink to="/shop" className="sec-more">{c.home.shopAll}</TLink>
        </div>
        <div className="pc-grid row-scroll">{PRODUCTS.filter(p => p.status !== 'soon' && p.k !== 'any').map(p => <ProductCard key={p.k} p={p} />)}</div>
      </div>
    </section>

    <section className="sec">
      <div className="wrap">
        <div className="sec-head">
          <div><h2 className="display-l">{c.home.exTitle}</h2><p className="lead">{c.home.exLead}</p></div>
          <TLink to={`/examples?f=${f}`} className="sec-more">{c.home.exAll}</TLink>
        </div>
        <FieldFilter value={f} onChange={v => v !== 'all' && setF(v)} withAll={false} />
        <div className="ec-grid row-scroll" style={{ marginTop: 20 }}>{examples.map(e => <ExampleCard key={e.id} e={e} />)}</div>
      </div>
    </section>

    <Steps />
    <WatchPrint />
    <Faq />
  </>);
}

/* ---------------- Print your file (/print) ---------------- */
export function Print() {
  const { c, t, lang } = useStore();
  const [sp] = useSearchParams();
  const item = sp.get('item') as ProductKey | null;
  const ex = EXAMPLES.find(e => e.id === sp.get('ex'));
  const typeParam = sp.get('type') as TypeKey | null;
  useMeta('print');
  useEffect(() => { track('visit'); track('open', item || ex?.id || 'print'); }, [item, ex]);
  const notes = ex ? c.ex.orderMsg(ex.t[lang]) : '';
  return (<>
    <section className="ph">
      <div className="wrap">
        <h1 className="display-xl">{c.print.title}</h1>
        <p className="lead">{c.print.lead}</p>
      </div>
    </section>
    <section className="sec" style={{ paddingTop: 0 }} id="form">
      <div className="wrap qb">
        <aside className="qb-side">
          {ex && <div className="qb-ex card"><img src={exImg(ex)} alt="" width={800} height={600} /><b>{ex.t[lang]}</b><span className="mono ltr">{ex.m} · {ex.s}</span></div>}
          <ol className="qb-steps">{t.steps.items.map((s, i) => <li key={i}><span className="ltr">{i + 1}</span><div><b>{s.t}</b><p className="small">{s.d}</p></div></li>)}</ol>
          <p className="small qb-lic">{t.quote.license}</p>
        </aside>
        <QuoteForm key={(item || '') + (ex?.id || '')} item={item || undefined} defaultType={ex?.type || typeParam || 'student'} prefillNotes={notes} />
      </div>
    </section>
    <Filament />
  </>);
}

/* ---------------- Shop ---------------- */
export function Shop() {
  const { c } = useStore();
  useMeta('shop');
  useEffect(() => { track('visit'); }, []);
  return (<>
    <section className="ph">
      <div className="wrap"><h1 className="display-xl">{c.shop.title}</h1><p className="lead">{c.shop.lead}</p></div>
    </section>
    <section className="sec" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="pc-grid pc-grid-3">{PRODUCTS.map(p => <ProductCard key={p.k} p={p} />)}</div>
        <div className="shop-custom card">
          <h2 className="h2">{c.shop.customTitle}</h2>
          <LinkButton to="/print" variant="primary">{c.shop.customCta}</LinkButton>
        </div>
      </div>
    </section>
  </>);
}

/* ---------------- Examples ---------------- */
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
    <section className="sec dl">
      <div className="wrap dl-grid">
        <div><h2 className="display-l">{p.deadlineTitle}</h2><p className="lead" style={{ marginTop: 10 }}>{p.deadlineLead}</p></div>
        <div className="dl-card card">
          <label className="dl-field"><span>{p.discussion}</span><input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
          <div className="dl-out">
            <span className="small">{p.sendBy}</span>
            <div className="dl-row"><b className="dl-tag is-ideal">{p.ideal}</b><span>{fmt(ideal)}</span></div>
            <div className={`dl-row${late ? ' is-late' : ''}`}><b className="dl-tag">{p.latest}</b><span>{fmt(latest)}</span></div>
          </div>
          <p className="small">{p.deadlineNote}</p>
          <LinkButton to="/print?type=student" variant="primary">{t.ui.getPrice}</LinkButton>
        </div>
      </div>
    </section>
  );
}

export function Examples() {
  const { c } = useStore();
  const [sp, setSp] = useSearchParams();
  const view = (sp.get('for') as View | null) ?? null;
  const fromView = view && VIEWS[view] ? VIEWS[view] : null;
  const fParam = sp.get('f') as Field | null;
  const f: Field | 'all' = fParam && FIELDS.includes(fParam) ? fParam : fromView ?? 'all';
  useMeta('examples');
  useEffect(() => { track('visit'); }, []);
  const items = EXAMPLES.filter(e => f === 'all' || e.f.includes(f));
  const head = view && c.ex.views[view] ? c.ex.views[view] : [c.ex.title, c.ex.lead];
  return (<>
    <section className="ph">
      <div className="wrap"><h1 className="display-xl">{head[0]}</h1><p className="lead">{head[1]}</p></div>
    </section>
    <section className="sec" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <FieldFilter value={f} onChange={v => { const n = new URLSearchParams(sp); if (v === 'all') n.delete('f'); else n.set('f', v); setSp(n, { replace: true }); }} />
        <div className="ec-grid ec-grid-all" style={{ marginTop: 20 }}>{items.map(e => <ExampleCard key={e.id} e={e} />)}</div>
      </div>
    </section>
    {view === 'students' && <Deadline />}
  </>);
}

/* ---------------- 404 ---------------- */
export function NotFound() {
  const { c } = useStore();
  useMeta('notFound');
  return (
    <section className="ph nf">
      <div className="wrap nf-grid">
        <IsoCube size={120} mood="dizzy" />
        <div><h1 className="display-xl">{c.notFound[0]}</h1><p className="lead">{c.notFound[1]}</p>
          <div className="hh-ctas" style={{ marginTop: 20 }}><LinkButton to="/" variant="primary">{c.nav.home}</LinkButton><LinkButton to="/print">{c.nav.cta}</LinkButton></div></div>
      </div>
    </section>
  );
}
