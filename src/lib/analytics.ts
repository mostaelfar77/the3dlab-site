import { inject, pageview } from '@vercel/analytics';
import { splitPath } from './route';

// Cookieless page counts (Vercel Web Analytics). Each tap that opens WhatsApp is also counted, as a view of
// /go/whatsapp/<page it came from>, because custom events aren't part of the free plan.
export function initAnalytics() {
  if (!import.meta.env.PROD || import.meta.env.VITE_PREVIEW) return;
  inject({ mode: 'production' });
  document.addEventListener('click', e => {
    const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
    if (!a) return;
    const { path } = splitPath(location.pathname);
    pageview({ path: `/go/whatsapp${path === '/' ? '/home' : path}` });
  }, true);
}
