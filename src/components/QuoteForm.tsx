import { useMemo, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { SITE, waLink } from '../config';
import { PRODUCTS, type ProductKey } from '../lib/catalog';
import { track } from '../lib/track';
import { IconChat, IconCheck } from './Icons';
import { IsoCube } from './IsoCube';
import './QuoteForm.css';

export type TypeKey = 'student' | 'personal' | 'part' | 'business' | 'kit';
const HOSTS = [['makerworld.com', 'MakerWorld'], ['printables.com', 'Printables'], ['thingiverse.com', 'Thingiverse'], ['cults3d.com', 'Cults3D'], ['thangs.com', 'Thangs']] as const;
const SHOP_ITEMS = PRODUCTS.filter(p => p.k !== 'any').map(p => p.k);

// Egyptian mobiles: 01x xxxx xxxx (11 digits), optionally as +20 / 0020. Other countries: 8–15 digits with +.
export function phoneOk(raw: string) {
  const d = raw.replace(/[\s\-().]/g, '');
  if (/^(\+20|0020|20)?0?1[0125]\d{8}$/.test(d)) return true;
  return /^\+\d{8,15}$/.test(d);
}
const emailOk = (v: string) => /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v);

type State = { k: 'idle' } | { k: 'sending' } | { k: 'ok'; ref: string; wa: string; shop: boolean } | { k: 'fail'; wa: string };

export function QuoteForm({ defaultType = 'student', item, prefillNotes = '' }: { defaultType?: TypeKey; item?: ProductKey; prefillNotes?: string }) {
  const { t, c, lang } = useStore();
  const q = t.quote, f = c.form;
  const [type, setType] = useState<TypeKey>(item ? 'kit' : defaultType);
  const [shopItem, setShopItem] = useState<ProductKey>(item && item !== 'any' ? item : 'buddies');
  const [material, setMaterial] = useState<string>('help');
  const [size, setSize] = useState<'s' | 'm' | 'l' | 'xl'>('m');
  const [file, setFile] = useState<'yes' | 'link' | 'no'>(item === 'any' ? 'link' : 'yes');
  const [link, setLink] = useState('');
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<State>({ k: 'idle' });
  const form = useRef<HTMLFormElement>(null);
  const linkInfo = useMemo(() => {
    if (!link.trim()) return null;
    try { const u = new URL(link.trim()); const h = HOSTS.find(([d]) => u.hostname.endsWith(d)); return h ? { ok: true, name: h[1] } : { ok: false, name: '' }; }
    catch { return { ok: false, name: '' }; }
  }, [link]);
  const isShop = type === 'kit';
  const itemName = c.products[shopItem][0];

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const el = form.current!; const fd = new FormData(el);
    const v = (k: string) => String(fd.get(k) || '').trim();
    const errs = { name: !v('name'), phone: !phoneOk(v('phone')), email: !emailOk(v('email')) };
    setBad(errs);
    const first = (['name', 'phone', 'email'] as const).find(k => errs[k]);
    if (first) { (el.elements.namedItem(first) as HTMLInputElement | null)?.focus(); return; }

    const lines = [q.msg.head, ''];
    const add = (label: string, val: string) => { if (val) lines.push(`${label}: ${val}`); };
    add(q.msg.name, v('name'));
    add(q.msg.type, q.types[type]);
    if (isShop) add(f.item, itemName);
    else {
      add(q.msg.material, material === 'help' ? q.materialHelp : material);
      add(q.msg.size, q.sizes[size]);
    }
    add(q.msg.colours, v('colours'));
    add(q.msg.qty, v('qty'));
    if (!isShop) { add(q.msg.date, v('date')); add(q.msg.file, q.files[file]); if (file === 'link') add(q.msg.link, link.trim()); }
    if (type === 'student') add(q.msg.uni, v('uni'));
    add(q.msg.notes, v('notes'));
    const payloadText = lines.join('\n');
    const waText = (ref?: string) => [lines[0], ...(ref ? [`Ref: ${ref}`] : []), ...lines.slice(1), '', isShop ? '' : q.msg.end].join('\n').trim();

    setState({ k: 'sending' });
    const payload = {
      lang, name: v('name'), phone: v('phone'), email: v('email'), type: q.types[type], item: isShop ? itemName : '',
      material: isShop ? '' : material === 'help' ? q.materialHelp : material,
      colours: v('colours'), size: isShop ? '' : q.sizes[size], qty: v('qty'), date: isShop ? '' : v('date'),
      file: isShop ? '' : q.files[file], link: !isShop && file === 'link' ? link.trim() : '',
      uni: type === 'student' ? v('uni') : '', notes: v('notes'), whatsapp: payloadText, website: v('website'),
    };
    try {
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 20000);
      let ok = false, ref = '';
      if (SITE.requestMailEndpoint) {
        // text/plain keeps this a "simple" request: Apps Script can't answer a CORS preflight, but its reply is readable.
        const r = await fetch(SITE.requestMailEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctl.signal });
        const j = await r.json().catch(() => ({}));
        ok = r.ok && j.ok === true; ref = j.ref || '';
      } else if (SITE.leadEmailEndpoint) {
        const r = await fetch(SITE.leadEmailEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: `New request: ${q.types[type]}`, _replyto: payload.email, ...payload, _template: 'box' }), signal: ctl.signal });
        ok = r.ok;
      }
      clearTimeout(timer);
      if (ok) { setState({ k: 'ok', ref, wa: waText(ref), shop: isShop }); track('complete', type); form.current?.closest('section')?.scrollIntoView({ block: 'start' }); }
      else setState({ k: 'fail', wa: waText() });
    } catch {
      setState({ k: 'fail', wa: waText() });
    }
  };

  const chip = <K extends string>(name: string, val: K, cur: K, set: (k: K) => void, label: string) => (
    <label className="qf-chip" key={val}>
      <input type="radio" name={name} value={val} checked={cur === val} onChange={() => set(val)} />
      <span>{label}</span>
    </label>
  );
  const err = (k: string, msg: string) => bad[k] ? <p id={`qf-${k}-msg`} className="qf-hint is-bad" role="alert">{msg}</p> : null;
  const aria = (k: string) => ({ 'aria-invalid': bad[k] || undefined, 'aria-describedby': bad[k] ? `qf-${k}-msg` : undefined, onChange: () => bad[k] && setBad(b => ({ ...b, [k]: false })) });

  if (state.k === 'ok') {
    return (
      <div className="qf qf-done" role="status">
        <IsoCube size={88} mood="wink" />
        <h2 className="h1">{f.okTitle}</h2>
        <p className="lead">{(state.shop ? f.okTextShop : f.okText)(state.ref || '—')}</p>
        <div className="qf-actions">
          <a className="btn btn-primary" href={waLink(state.wa)} target="_blank" rel="noopener"><span className="btn-label"><IconChat />{state.shop ? f.okWaShop : f.okWa}</span></a>
          <button className="btn btn-ghost" onClick={() => setState({ k: 'idle' })}><span className="btn-label">{f.okAgain}</span></button>
        </div>
      </div>
    );
  }

  return (
    <form className="qf" ref={form} onSubmit={submit} noValidate onFocus={() => track('start')}>
      <div className="qf-two">
        <div className="qf-field">
          <label htmlFor="qf-name">{q.name}</label>
          <input id="qf-name" name="name" autoComplete="name" placeholder={q.namePh} {...aria('name')} />
          {err('name', f.nameBad)}
        </div>
        <div className="qf-field">
          <label htmlFor="qf-phone">{f.phone}</label>
          <input id="qf-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder={f.phonePh} {...aria('phone')} />
          {err('phone', f.phoneBad)}
        </div>
      </div>
      <div className="qf-field">
        <label htmlFor="qf-email">{q.email}</label>
        <input id="qf-email" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" placeholder={q.emailPh} {...aria('email')} />
        {err('email', q.emailBad)}
      </div>
      <div className="qf-hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset className="qf-field">
        <legend>{q.type}</legend>
        <div className="qf-chips">{(Object.keys(q.types) as TypeKey[]).map(k => chip('type', k, type, setType, q.types[k]))}</div>
      </fieldset>
      {isShop ? (
        <fieldset className="qf-field">
          <legend>{f.item}</legend>
          <div className="qf-chips">{SHOP_ITEMS.map(k => chip('item', k, shopItem, setShopItem, c.products[k][0]))}</div>
        </fieldset>
      ) : (
        <fieldset className="qf-field">
          <legend>{q.material}</legend>
          <div className="qf-chips">
            {chip('material', 'help', material, setMaterial, q.materialHelp)}
            {SITE.materials.map(m => chip('material', m, material, setMaterial, m))}
          </div>
        </fieldset>
      )}
      <div className="qf-two">
        <div className="qf-field"><label htmlFor="qf-col">{q.colours}</label><input id="qf-col" name="colours" placeholder={q.coloursPh} /></div>
        <div className="qf-field"><label htmlFor="qf-qty">{q.qty}</label><input id="qf-qty" name="qty" type="number" min={1} inputMode="numeric" defaultValue={1} /></div>
      </div>
      {!isShop && <>
        <fieldset className="qf-field">
          <legend>{q.size}</legend>
          <div className="qf-chips">{(['s', 'm', 'l', 'xl'] as const).map(k => chip('size', k, size, setSize, q.sizes[k]))}</div>
        </fieldset>
        <fieldset className="qf-field">
          <legend>{q.file}</legend>
          <div className="qf-chips">{(['yes', 'link', 'no'] as const).map(k => chip('file', k, file, setFile, q.files[k]))}</div>
        </fieldset>
        {file === 'link' && (
          <div className="qf-field qf-link">
            <label htmlFor="qf-link">{q.link}</label>
            <input id="qf-link" name="link" type="url" inputMode="url" dir="ltr" placeholder={q.linkPh} value={link} onChange={e => setLink(e.target.value)} aria-describedby="qf-link-msg" />
            <p id="qf-link-msg" className={`qf-hint${linkInfo?.ok ? ' is-ok' : linkInfo ? ' is-bad' : ''}`} aria-live="polite">
              {linkInfo?.ok ? <><IconCheck /> {linkInfo.name} {q.linkOk}</> : linkInfo ? q.linkBad : q.license}
            </p>
          </div>
        )}
        <div className="qf-two">
          <div className="qf-field"><label htmlFor="qf-date">{q.date}</label><input id="qf-date" name="date" type="date" /></div>
          {type === 'student' && <div className="qf-field"><label htmlFor="qf-uni">{q.uni}</label><input id="qf-uni" name="uni" placeholder={q.uniPh} /></div>}
        </div>
      </>}
      <div className="qf-field"><label htmlFor="qf-notes">{q.notes}</label><textarea id="qf-notes" name="notes" rows={3} placeholder={q.notesPh} defaultValue={prefillNotes} /></div>

      {state.k === 'fail' && (
        <div className="qf-fail" role="alert">
          <b>{f.failTitle}</b>
          <p>{f.failText}</p>
          <div className="qf-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => submit()}><span className="btn-label">{f.retry}</span></button>
            <a className="btn btn-ghost btn-sm" href={waLink(state.wa)} target="_blank" rel="noopener"><span className="btn-label"><IconChat />{f.viaWa}</span></a>
          </div>
        </div>
      )}
      <button className="btn btn-primary qf-send" type="submit" disabled={state.k === 'sending'}>
        <span className="btn-label">{state.k === 'sending' ? f.sending : f.send}</span>
      </button>
      <p className="small">{f.note}</p>
    </form>
  );
}
