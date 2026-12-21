import type { ReactNode } from 'react';
import { useStore } from '../lib/store';
import { waLink } from '../config';
import { IconChat } from './Icons';
import { TLink } from './Transition';

export function WhatsAppButton({ label, message, size, variant = 'primary', onClick }: { label?: string; message?: string; size?: 'sm'; variant?: 'primary' | 'ghost'; onClick?: () => void }) {
  const { t } = useStore();
  const text = message ?? `${t.quote.msg.head} ${t.quote.msg.end}`;
  return (
    <a className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''}`} href={waLink(text)} target="_blank" rel="noopener" onClick={onClick}>
      <span className="btn-label"><IconChat />{label ?? t.ui.sendFileWa}</span>
    </a>
  );
}

export function LinkButton({ to, children, variant = 'ghost', size, onClick }: { to: string; children: ReactNode; variant?: 'primary' | 'ghost'; size?: 'sm'; onClick?: () => void }) {
  return (
    <TLink to={to} className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''}`} onClick={onClick}>
      <span className="btn-label">{children}</span>
    </TLink>
  );
}
