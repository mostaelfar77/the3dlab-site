// Four-step funnel: visit → open (product, example or price page) → start (form touched) → complete (request confirmed).
// Sent to our own Worker (/api/e), which stores counts in D1. No cookies, no personal data.
export type Step = 'visit' | 'open' | 'start' | 'complete';
const sent = new Set<string>();
export function track(step: Step, detail = '') {
  const key = step + detail;
  if (step !== 'visit' && sent.has(key)) return; // count each step once per page view
  sent.add(key);
  try {
    const body = JSON.stringify({ s: step, d: detail.slice(0, 60), p: location.pathname, l: document.documentElement.lang, m: matchMedia('(max-width: 700px)').matches ? 'phone' : 'desktop' });
    if (!navigator.sendBeacon?.('/api/e', new Blob([body], { type: 'application/json' }))) fetch('/api/e', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch { /* analytics must never break the page */ }
}
