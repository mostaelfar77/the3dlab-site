import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { useGo } from './Transition';
import { waLink } from '../config';
import { kubo } from '../lib/kubo';
import { sound } from '../lib/sound';
import './Keys.css';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// Keyboard shortcuts, the shortcuts sheet, and the Konami "draft mode" easter egg.
export function Keys() {
  const { t, toggleTheme, toggleLang, toggleMute, draft, setDraft } = useStore();
  const go = useGo();
  const [sheet, setSheet] = useState(false);
  const seq = useRef<string[]>([]);
  const gPressed = useRef(0);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt?.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq.current = [...seq.current, k].slice(-KONAMI.length);
      if (seq.current.join() === KONAMI.join()) { setDraft(true); sound.play('done'); kubo.say('Draft mode. Blueprints only.', 'focus'); return; }
      if (k === 'Escape') { if (sheet) setSheet(false); else if (draft) setDraft(false); return; }
      if (k === '?') { setSheet(s => !s); sound.play('pop'); return; }
      if (k === 't') toggleTheme();
      else if (k === 'l') toggleLang();
      else if (k === 'm') toggleMute();
      else if (k === 'w') window.open(waLink(`${t.quote.msg.head} ${t.quote.msg.end}`), '_blank', 'noopener');
      else if (k === 'g') gPressed.current = Date.now();
      else if (k === 'h' && Date.now() - gPressed.current < 1200) go('/');
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [t, toggleTheme, toggleLang, toggleMute, draft, setDraft, sheet, go]);

  useEffect(() => { if (sheet) closeBtn.current?.focus(); }, [sheet]);

  if (!sheet) return null;
  return (
    <div className="keys" role="dialog" aria-modal="true" aria-label={t.shortcuts.title} onClick={() => setSheet(false)}>
      <div className="keys-card" onClick={e => e.stopPropagation()}>
        <div className="keys-head"><h2 className="h2">{t.shortcuts.title}</h2><button ref={closeBtn} className="pill" onClick={() => setSheet(false)}>Esc</button></div>
        <dl className="keys-list">
          {t.shortcuts.items.map(([k, d]) => (<div key={k}><dt><kbd className="ltr">{k}</kbd></dt><dd>{d}</dd></div>))}
        </dl>
        <p className="small">{t.shortcuts.secret}</p>
      </div>
    </div>
  );
}
