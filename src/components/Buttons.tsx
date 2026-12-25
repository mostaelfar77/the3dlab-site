import type { ReactNode } from 'react';
import Magnet from '../vendor/reactbits/Magnet';
import { finePointer, lite } from '../lib/device';
import { useStore } from '../lib/store';
import { waLink } from '../config';
import { kubo } from '../lib/kubo';
import { sound } from '../lib/sound';
import { IconChat } from './Icons';
import { TLink } from './Transition';

export function Magnetic({ children, strength = 3, padding = 70 }: { children: ReactNode; strength?: number; padding?: number }) {
  if (!finePointer || lite) return <>{children}</>;
  return <Magnet padding={padding} magnetStrength={strength} maxOffset={18} spring={{ stiffness: 220, damping: 15 }} style={{ display: 'inline-block' }}>{children}</Magnet>;
}

export function WhatsAppButton({ label, message, size, variant = 'primary' }: { label?: string; message?: string; size?: 'sm'; variant?: 'primary' | 'ghost' }) {
  const { t } = useStore();
  const text = message ?? `${t.quote.msg.head} ${t.quote.msg.end}`;
  return (
    <Magnetic>
      <a
        className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''}`}
        href={waLink(text)} target="_blank" rel="noopener"
        data-cursor-label="WhatsApp"
        onMouseEnter={() => kubo.say(t.kubo.cta, 'wink', 2200)}
        onClick={() => sound.play('click')}
      >
        <span className="btn-label"><IconChat />{label ?? t.ui.sendFileWa}</span>
      </a>
    </Magnetic>
  );
}

export function LinkButton({ to, children, variant = 'ghost', label }: { to: string; children: ReactNode; variant?: 'primary' | 'ghost'; label?: string }) {
  return (
    <Magnetic>
      <TLink to={to} className={`btn btn-${variant}`} data-cursor-label={label}>
        <span className="btn-label">{children}</span>
      </TLink>
    </Magnetic>
  );
}
