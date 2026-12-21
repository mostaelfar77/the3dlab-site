import { useStore } from '../lib/store';
import { SITE, waLink } from '../config';
import { TLink } from './Transition';
import { IsoCube } from './IsoCube';
import { IconInsta, IconChat, IconMail } from './Icons';
import './Footer.css';

export function Footer() {
  const { t, c } = useStore();
  return (
    <footer className="ft">
      <div className="wrap ft-grid">
        <div className="ft-brand">
          <IsoCube size={56} mood="wink" />
          <div>
            <p className="ft-tag">{t.footer.tagline}</p>
            <p className="small">{t.footer.managed}</p>
          </div>
        </div>
        <nav className="ft-links" aria-label={c.footer.links}>
          <TLink to="/print">{c.nav.print}</TLink>
          <TLink to="/shop">{c.nav.shop}</TLink>
          <TLink to="/examples">{c.nav.examples}</TLink>
        </nav>
        <div className="ft-contact">
          <a href={waLink(t.quote.msg.head)} target="_blank" rel="noopener" className="ft-c"><IconChat /><span className="ltr">{SITE.whatsappDisplay}</span></a>
          <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" className="ft-c"><IconInsta /><span className="ltr">@{SITE.instagram}</span></a>
          <a href={`mailto:${SITE.email}`} className="ft-c"><IconMail /><span className="ltr">{SITE.email}</span></a>
          <p className="small">{t.footer.pickup}</p>
        </div>
      </div>
      <div className="wrap ft-base small"><span>{t.footer.rights}</span></div>
    </footer>
  );
}
