import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import { SITE } from '../config';
import { Logo } from './Logo';
import { TLink } from './Transition';
import { IconMenu, IconClose, IconMoon, IconSun, IconChat } from './Icons';
import './Header.css';

const NAV = [['/print', 'print'], ['/shop', 'shop'], ['/examples', 'examples']] as const;

export function Header() {
  const { t, c, toggleLang, theme, toggleTheme } = useStore();
  const loc = useLocation();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setSolid(scrollY > 8);
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [open]);

  return (
    <>
      <a className="skip" href="#main">{t.ui.skip}</a>
      <header className={`hdr${solid || open ? ' is-solid' : ''}`}>
        <div className="hdr-in wrap">
          <TLink to="/" className="hdr-logo" aria-label="The3DLab"><Logo height={28} /></TLink>
          <nav className="hdr-nav" aria-label="Main">
            {NAV.map(([to, k]) => (
              <TLink key={to} to={to} className={`hdr-link${loc.pathname === to ? ' is-active' : ''}`} aria-current={loc.pathname === to ? 'page' : undefined}>{c.nav[k]}</TLink>
            ))}
          </nav>
          <div className="hdr-tools">
            <button className="pill hdr-lang" onClick={toggleLang} aria-label={t.ui.langLabel}>
              <span lang={(t.ui.lang as string) === 'EN' ? 'en' : 'ar'}>{t.ui.lang}</span>
            </button>
            <button className="pill icon-pill" onClick={toggleTheme} aria-label={`${t.ui.theme}: ${theme === 'dark' ? t.ui.themeLight : t.ui.themeDark}`}>
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <TLink to="/print" className="btn btn-primary btn-sm hdr-cta"><span className="btn-label">{c.nav.cta}</span></TLink>
            <button className="pill icon-pill hdr-menu" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? c.nav.close : c.nav.menu}>
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="mm" id="mobile-menu" role="dialog" aria-modal="true" aria-label={c.nav.menu}>
          <nav className="mm-nav wrap">
            {[['/', 'home'] as const, ...NAV].map(([to, k]) => (
              <TLink key={to} to={to} className={`mm-link${loc.pathname === to ? ' is-active' : ''}`}>{c.nav[k]}</TLink>
            ))}
            <div className="mm-foot">
              <TLink to="/print" className="btn btn-primary"><span className="btn-label">{c.nav.cta}</span></TLink>
              <a className="btn btn-ghost" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener"><span className="btn-label"><IconChat /><span className="ltr">{SITE.whatsappDisplay}</span></span></a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
