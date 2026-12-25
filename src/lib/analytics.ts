import { inject, pageview } from '@vercel/analytics';
import { splitPath } from './route';

// Cookieless page counts (Vercel Web Analytics). Each tap that opens WhatsApp is also counted, as a view of
// /go/whatsapp/<page it came from>, because custom events aren't part of the free plan.
// The address is swapped in beforeSend for that one view only: pageview({ path }) would relabel every later page too.
let tapFrom: string | null = null;

export function initAnalytics() {
  if (!import.meta.env.PROD || import.meta.env.VITE_PREVIEW) return;
  inject({
    mode: 'production',
    beforeSend: e => {
      if (e.type !== 'pageview' || !tapFrom) return e;
      const url = new URL(`/go/whatsapp${tapFrom}`, location.origin).href;
      tapFrom = null;
      return { ...e, url };
    },
  });
  document.addEventListener('click', e => {
    if (!(e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]')) return;
    const { path } = splitPath(location.pathname);
    tapFrom = path === '/' ? '/home' : path;
    pageview({});
  }, true);
}
