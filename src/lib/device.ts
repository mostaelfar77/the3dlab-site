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
export const dpr = () => Math.min(window.devicePixelRatio || 1, isPhone ? 2 : lowPower() ? 1.25 : 1.5);
