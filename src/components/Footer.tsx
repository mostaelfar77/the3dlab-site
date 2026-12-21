import { useStore } from '../lib/store';
import { SITE, waLink } from '../config';
import { finePointer } from '../lib/device';
import { Kinetic } from './Kinetic';
import { WhatsAppButton, LinkButton } from './Buttons';
import { TLink } from './Transition';
import { IsoCube } from './IsoCube';
import { IconInsta, IconChat, IconMail } from './Icons';
import './Footer.css';

export function Footer() {
  const { t, lang } = useStore();
  return (
    <footer className="ft" data-kubo="cta" data-kubo-mood="wink">
      <div className="wrap">
        <div className="ft-cta">
          <Kinetic text={t.cta.title} className="display-xl ft-t1" />
          <Kinetic text={t.cta.title2} className="display-xl ft-t2 layered" delay={0.15} />
          <p className="lead" data-reveal="200">{t.cta.lead}</p>
          <div className="ft-btns" data-reveal="300">
            <WhatsAppButton />
            <LinkButton to="/quote">{t.ui.getPrice}</LinkButton>
          </div>
        </div>
        <div className="ft-grid">
          <div className="ft-brand">
            <IsoCube size={72} mood="wink" />
            <div>
              <p className="ft-tag">{t.footer.tagline}</p>
              <p className="small">{t.footer.managed}</p>
            </div>
          </div>
          <nav className="ft-links" aria-label="Footer">
            <TLink to="/students">{t.nav.students}</TLink>
            <TLink to="/individuals">{t.nav.individuals}</TLink>
            <TLink to="/business">{t.nav.business}</TLink>
            <TLink to="/shop">{t.nav.collectors}</TLink>
            <TLink to="/work">{t.nav.work}</TLink>
            <TLink to="/lab">{t.nav.lab}</TLink>
            <TLink to="/quote">{t.nav.quote}</TLink>
          </nav>
          <div className="ft-contact">
            <a href={waLink(`${t.quote.msg.head}`)} target="_blank" rel="noopener" className="ft-c"><IconChat /><span className="ltr">{SITE.whatsappDisplay}</span></a>
            <a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener" className="ft-c"><IconInsta /><span className="ltr">@{SITE.instagram}</span></a>
            <a href={`mailto:${SITE.email}`} className="ft-c"><IconMail /><span className="ltr">{SITE.email}</span></a>
            <p className="small">{t.footer.pickup}</p>
          </div>
        </div>
        <div className="ft-base small">
          <span>{t.footer.rights}</span>
          {finePointer && <span>{t.ui.shortcuts}</span>}
          <span className="ft-dim dim"><span className="ltr">{lang === 'ar' ? '٢٥٦٫٠' : '256.0'} mm</span></span>
        </div>
      </div>
    </footer>
  );
}
