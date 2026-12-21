// Small stroke icons drawn for this site (1.8px stroke, round caps).
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const IconChat = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M20.5 11.6a8.3 8.3 0 0 1-12.2 7.3L3.5 20.5l1.6-4.6A8.3 8.3 0 1 1 20.5 11.6z" /><path {...P} d="M9 10.5h6M9 13.5h4" /></svg>
);
export const IconArrow = ({ flip = false }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}><path {...P} d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconSun = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle {...P} cx="12" cy="12" r="4" /><path {...P} d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
);
export const IconMoon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
);
export const IconSound = ({ off = false }: { off?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path {...P} d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {off ? <path {...P} d="M16 9.5l5 5M21 9.5l-5 5" /> : <path {...P} d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
  </svg>
);
export const IconMenu = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M4 8h16M4 16h16" /></svg>);
export const IconClose = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconInsta = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="3.5" y="3.5" width="17" height="17" rx="5" /><circle {...P} cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" /></svg>
);
export const IconMail = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="3" y="5.5" width="18" height="13" rx="2.5" /><path {...P} d="M3.5 7l8.5 6 8.5-6" /></svg>
);
export const IconCheck = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const IconPlus = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 5v14M5 12h14" /></svg>);
