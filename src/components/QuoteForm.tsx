import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { SITE, waLink, openExternal } from '../config';
import { sound } from '../lib/sound';
import { kubo } from '../lib/kubo';
import ClickSpark from '../vendor/reactbits/ClickSpark';
import { IconChat, IconCheck } from './Icons';
import { Magnetic } from './Buttons';
import './QuoteForm.css';

type TypeKey = 'student' | 'personal' | 'part' | 'business' | 'kit';
const HOSTS = [['makerworld.com', 'MakerWorld'], ['printables.com', 'Printables'], ['thingiverse.com', 'Thingiverse'], ['cults3d.com', 'Cults3D'], ['thangs.com', 'Thangs']] as const;

export function QuoteForm({ defaultType = 'student' }: { defaultType?: TypeKey }) {
  const { t, lang } = useStore();
  const q = t.quote;
  const [type, setType] = useState<TypeKey>(defaultType);
  const [material, setMaterial] = useState<string>('help');
  const [size, setSize] = useState<'s' | 'm' | 'l' | 'xl'>('m');
  const [file, setFile] = useState<'yes' | 'link' | 'no'>('yes');
  const [link, setLink] = useState('');
  const [sent, setSent] = useState(false);
  const [emailed, setEmailed] = useState(false);
  const [emailBad, setEmailBad] = useState(false);
  const linkInfo = useMemo(() => {
    if (!link.trim()) return null;
    try { const u = new URL(link.trim()); const h = HOSTS.find(([d]) => u.hostname.endsWith(d)); return h ? { ok: true, name: h[1] } : { ok: false, name: '' }; }
    catch { return { ok: false, name: '' }; }
  }, [link]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || '').trim();
    const email = v('email');
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(email)) {
      setEmailBad(true);
      (e.currentTarget.elements.namedItem('email') as HTMLInputElement | null)?.focus();
      return;
    }
    setEmailBad(false);
    const lines = [q.msg.head, ''];
    const add = (label: string, val: string) => { if (val) lines.push(`${label}: ${val}`); };
    add(q.msg.name, v('name'));
    add(q.msg.type, q.types[type]);
    add(q.msg.material, material === 'help' ? q.materialHelp : material);
    add(q.msg.colours, v('colours'));
    add(q.msg.size, q.sizes[size]);
    add(q.msg.qty, v('qty'));
    add(q.msg.date, v('date'));
    add(q.msg.file, q.files[file]);
    if (file === 'link') add(q.msg.link, link.trim());
    if (type === 'student') add(q.msg.uni, v('uni'));
    add(q.msg.notes, v('notes'));
    lines.push('', q.msg.end);
    const text = lines.join('\n');
    openExternal(waLink(text));
    setSent(true); sound.play('done'); kubo.say(t.kubo.sent, 'wink', 3500);
    // Email: the customer's confirmation + the owner's copy. Best-effort; WhatsApp is the main channel.
    if (SITE.requestMailEndpoint) {
      const payload = {
        lang, name: v('name'), email, type: q.types[type],
        material: material === 'help' ? q.materialHelp : material,
        colours: v('colours'), size: q.sizes[size], qty: v('qty'), date: v('date'),
        file: q.files[file], link: file === 'link' ? link.trim() : '',
        uni: type === 'student' ? v('uni') : '', notes: v('notes'), whatsapp: text, website: v('website'),
      };
      // text/plain keeps this a "simple" request (no CORS preflight, which Apps Script can't answer).
      // Its reply is readable, so the email line only shows once the email really went out.
      setEmailed(false);
      fetch(SITE.requestMailEndpoint, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .then(r => r.json()).then(j => { if (j && j.ok && j.confirmed !== false) setEmailed(true); })
        .catch(() => {});
    } else if (SITE.leadEmailEndpoint) {
      fetch(SITE.leadEmailEndpoint, {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `New quote request: ${q.types[type]}`, _replyto: email, email, language: lang, message: text, _template: 'box' }),
      }).catch(() => {});
    }
  };

  const chip = <K extends string>(name: string, val: K, cur: K, set: (k: K) => void, label: string) => (
    <label className="qf-chip" key={val}>
      <input type="radio" name={name} value={val} checked={cur === val} onChange={() => { set(val); sound.play('tick'); }} />
      <span>{label}</span>
    </label>
  );

  return (
    <form className="qf" onSubmit={submit} noValidate>
      <div className="qf-field">
        <label htmlFor="qf-name">{q.name}</label>
        <input id="qf-name" name="name" autoComplete="given-name" placeholder={q.namePh} />
      </div>
      <div className="qf-field">
        <label htmlFor="qf-email">{q.email}</label>
        <input id="qf-email" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" required placeholder={q.emailPh}
          aria-invalid={emailBad || undefined} aria-describedby={emailBad ? 'qf-email-msg' : undefined} onChange={() => emailBad && setEmailBad(false)} />
        {emailBad && <p id="qf-email-msg" className="qf-hint is-bad" role="alert">{q.emailBad}</p>}
      </div>
      <div className="qf-hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset className="qf-field">
        <legend>{q.type}</legend>
        <div className="qf-chips">{(Object.keys(q.types) as TypeKey[]).map(k => chip('type', k, type, setType, q.types[k]))}</div>
      </fieldset>
      <fieldset className="qf-field">
        <legend>{q.material}</legend>
        <div className="qf-chips">
          {chip('material', 'help', material, setMaterial, q.materialHelp)}
          {SITE.materials.map(m => chip('material', m, material, setMaterial, m))}
        </div>
      </fieldset>
      <div className="qf-two">
        <div className="qf-field"><label htmlFor="qf-col">{q.colours}</label><input id="qf-col" name="colours" placeholder={q.coloursPh} /></div>
        <div className="qf-field"><label htmlFor="qf-qty">{q.qty}</label><input id="qf-qty" name="qty" type="number" min={1} inputMode="numeric" defaultValue={1} /></div>
      </div>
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
      <div className="qf-field"><label htmlFor="qf-notes">{q.notes}</label><textarea id="qf-notes" name="notes" rows={3} placeholder={q.notesPh} /></div>
      <ClickSpark sparkColor={['#FF6A1A', '#FFD23F']} sparkCount={10} sparkRadius={40} sparkSize={12} shape="line">
        <Magnetic strength={5}>
          <button className="btn btn-primary qf-send" type="submit"><span className="btn-label"><IconChat />{q.send}</span></button>
        </Magnetic>
      </ClickSpark>
      <p className="small" role="status" aria-live="polite">{sent ? <>{q.sent}{emailed && <> {q.sentEmail}</>}</> : q.note}</p>
    </form>
  );
}
