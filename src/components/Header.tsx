import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import { gsap, stopScroll, startScroll } from '../lib/scroll';
import { sound } from '../lib/sound';
import { Logo } from './Logo';
import { TLink, useGo } from './Transition';
import { WhatsAppButton } from './Buttons';
import { IconMenu, IconClose, IconMoon, IconSun, IconSound } from './Icons';
import { IsoCube } from './IsoCube';
import './Header.css';

const NAV = [
  ['/students', 'students'], ['/individuals', 'individuals'], ['/business', 'business'],
  ['/collectors', 'collectors'], ['/work', 'work'], ['/lab', 'lab'],
] as const;

export function Header() {
  const { t, toggleLang, theme, toggleTheme, muted, toggleMute } = useStore();
  const loc = useLocation();
  const go = useGo();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const themeIcon = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setSolid(y > 24);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 240); last = y; }
    };
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  useEffect(() => {
    const el = menu.current; if (!el) return;
    if (open) {
      stopScroll(); document.body.style.overflow = 'hidden';
      gsap.timeline()
        .set(el, { visibility: 'visible' })
        .fromTo(el.querySelectorAll('.mm-bar'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: .45, ease: 'power3.inOut', stagger: { each: .03, from: 'end' } })
        .fromTo(el.querySelectorAll('.mm-link'), { yPercent: 110 }, { yPercent: 0, duration: .7, ease: 'expo.out', stagger: .05 }, '-=.15')
        .fromTo(el.querySelectorAll('.mm-foot > *'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, stagger: .05 }, '<.2');
    } else if (el.style.visibility === 'visible') {
      startScroll(); document.body.style.overflow = '';
      gsap.timeline()
        .to(el.querySelectorAll('.mm-link, .mm-foot > *'), { opacity: 0, duration: .2 })
        .to(el.querySelectorAll('.mm-bar'), { scaleY: 0, transformOrigin: '50% 0%', duration: .4, ease: 'power3.inOut', stagger: .025 })
        .set(el, { visibility: 'hidden' }).set(el.querySelectorAll('.mm-link, .mm-foot > *'), { opacity: 1 });
    }
  }, [open]);

  const flipTheme = () => {
    if (themeIcon.current) gsap.fromTo(themeIcon.current, { rotateY: 0 }, { rotateY: 180, duration: .45, ease: 'back.out(2)', clearProps: 'transform' });
    toggleTheme();
  };

  return (
    <>
      <a className="skip" href="#main">{t.ui.skip}</a>
      <header className={`hdr${hidden && !open ? ' is-hidden' : ''}${solid ? ' is-solid' : ''}`}>
        <div className="hdr-in wrap">
          <TLink to="/" className="hdr-logo" aria-label="The3DLab" data-cursor-label={t.nav.home}><Logo height={30} /></TLink>
          <nav className="hdr-nav" aria-label="Main">
            {NAV.map(([to, k]) => (
              <TLink key={to} to={to} className={`hdr-link${loc.pathname === to ? ' is-active' : ''}`} aria-current={loc.pathname === to ? 'page' : undefined}>
                {t.nav[k]}
                <svg className="hdr-curl" viewBox="0 0 40 10" aria-hidden="true"><path d="M2 6 C 12 9, 22 1, 30 5 S 38 6, 38 3" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round" pathLength={1} /></svg>
              </TLink>
            ))}
          </nav>
          <div className="hdr-tools">
            <button className="pill hdr-lang" onClick={toggleLang} aria-label={t.ui.langLabel} data-cursor-label={t.ui.lang}>
              <span lang={(t.ui.lang as string) === 'EN' ? 'en' : 'ar'}>{t.ui.lang}</span>
            </button>
            <button className="pill icon-pill" onClick={flipTheme} aria-label={`${t.ui.theme}: ${theme === 'dark' ? t.ui.themeLight : t.ui.themeDark}`}>
              <span ref={themeIcon} style={{ display: 'grid' }}>{theme === 'dark' ? <IconSun /> : <IconMoon />}</span>
            </button>
            <button className="pill icon-pill" onClick={toggleMute} aria-pressed={!muted} aria-label={muted ? t.ui.soundOff : t.ui.soundOn}>
              <IconSound off={muted} />
            </button>
            <span className="hdr-cta"><WhatsAppButton size="sm" label={t.ui.sendFile} /></span>
            <button className="pill icon-pill hdr-menu" onClick={() => { setOpen(o => !o); sound.play('click'); }} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t.nav.close : t.nav.menu}>
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>
      <div className="mm" id="mobile-menu" ref={menu} role="dialog" aria-modal="true" aria-label={t.nav.menu} style={{ visibility: 'hidden' }}>
        <div className="mm-bars" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span className="mm-bar" key={i} />)}</div>
        <div className="mm-in wrap">
          <nav className="mm-nav">
            {[['/', 'home'] as const, ...NAV, ['/quote', 'quote'] as const].map(([to, k], i) => (
              <span className="mm-row" key={to}>
                <a href={to} className="mm-link" onClick={e => { e.preventDefault(); setOpen(false); setTimeout(() => go(to), 380); }}>
                  <span className="mm-n ltr">{String(i).padStart(2, '0')}</span>{t.nav[k]}
                </a>
              </span>
            ))}
          </nav>
          <div className="mm-foot">
            <WhatsAppButton />
            <div className="mm-kubo"><IsoCube size={64} mood="wink" /><span className="small">{t.footer.managed}</span></div>
          </div>
        </div>
      </div>
    </>
  );
}
