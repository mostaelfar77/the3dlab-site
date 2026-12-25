// Device classes drive which interactions a visitor gets (brand book: per device).
export const isBrowser = typeof window !== 'undefined';
export const finePointer = isBrowser && matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isTouch = isBrowser && matchMedia('(pointer: coarse)').matches;
export const isPhone = isBrowser && Math.min(screen.width, screen.height) < 600;
export const isTablet = isTouch && !isPhone;
export const reducedMotion = () => isBrowser && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lowPower = () => {
  if (!isBrowser) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number };
  return isPhone || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) || (nav.hardwareConcurrency || 8) <= 4;
};
// Older laptops and budget phones: few cores or little memory. They get the light version of the page:
// native scrolling and cursor, a drawn hero cube instead of a 3D one, and simpler 3D further down.
// iPhones report few cores but have fast graphics, so they are left out.
const isIOS = isBrowser && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
export const lite = isBrowser && !isIOS && ((navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4);
export const dpr = () => (lite ? 1 : Math.min(window.devicePixelRatio || 1, isPhone ? 2 : lowPower() ? 1.25 : 1.5));

// Runs heavy work when the page is quiet, one job at a time, so scenes never start on top of each other or mid-scroll.
const jobs: (() => void)[] = [];
let running = false, lastScroll = 0;
if (isBrowser) addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
function next(since: number) {
  const job = jobs[0];
  if (!job) { running = false; return; }
  const quiet = performance.now() - lastScroll > 140;
  if (!quiet && performance.now() - since < (lite ? 1600 : 900)) { setTimeout(next, 60, since); return; }
  jobs.shift(); job();
  setTimeout(() => next(performance.now()), 180);
}
export function whenQuiet(job: () => void) {
  jobs.push(job);
  if (!running) { running = true; setTimeout(() => next(performance.now()), 30); }
  return () => { const i = jobs.indexOf(job); if (i >= 0) jobs.splice(i, 1); };
}
