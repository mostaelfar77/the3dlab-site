import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { strings, type Lang, type Strings } from './strings';
import { sound } from './sound';

type Theme = 'light' | 'dark';
type Ctx = {
  lang: Lang; t: Strings; dir: 'ltr' | 'rtl'; setLang: (l: Lang) => void; toggleLang: () => void;
  theme: Theme; toggleTheme: () => void;
  muted: boolean; toggleMute: () => void;
  draft: boolean; setDraft: (v: boolean) => void;
  kuboHidden: boolean; setKuboHidden: (v: boolean) => void;
};

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

function initialLang(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'ar' || q === 'en') return q;
  const s = read('lang');
  if (s === 'ar' || s === 'en') return s;
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
  return prefs.some(l => /^ar\b/i.test(l)) ? 'ar' : 'en';
}
function initialTheme(): Theme {
  const s = read('theme');
  if (s === 'light' || s === 'dark') return s;
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [muted, setMuted] = useState(() => read('muted') === '1');
  const [draft, setDraft] = useState(false);
  const [kuboHidden, setKuboHiddenState] = useState(() => read('kuboHidden') === '1');

  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = strings[lang].meta.title;
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#070C1F' : '#F4F6FA');
  }, [theme]);
  useEffect(() => { sound.setMuted(muted); }, [muted]);
  useEffect(() => { document.documentElement.classList.toggle('draft', draft); }, [draft]);
  // Follow the OS theme until the visitor picks one
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const on = () => { if (!read('theme')) setTheme(mq.matches ? 'light' : 'dark'); };
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
  }, []);

  const setLang = useCallback((l: Lang) => { write('lang', l); setLangState(l); sound.play('home'); }, []);
  const toggleLang = useCallback(() => setLang(lang === 'en' ? 'ar' : 'en'), [lang, setLang]);
  const toggleTheme = useCallback(() => {
    setTheme(th => { const n = th === 'dark' ? 'light' : 'dark'; write('theme', n); return n; });
    sound.play('click');
  }, []);
  const toggleMute = useCallback(() => {
    setMuted(m => { const n = !m; write('muted', n ? '1' : '0'); if (!n) setTimeout(() => sound.play('done'), 30); return n; });
  }, []);
  const setKuboHidden = useCallback((v: boolean) => { write('kuboHidden', v ? '1' : '0'); setKuboHiddenState(v); }, []);

  const value = useMemo<Ctx>(() => ({
    lang, t: strings[lang] as unknown as Strings, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, toggleLang,
    theme, toggleTheme, muted, toggleMute, draft, setDraft, kuboHidden, setKuboHidden,
  }), [lang, setLang, toggleLang, theme, toggleTheme, muted, toggleMute, draft, kuboHidden, setKuboHidden]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
