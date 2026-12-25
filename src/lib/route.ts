import { useLocation } from 'react-router-dom';
import type { Lang } from './strings';

// English lives at /, Arabic at /ar. Everything that builds or reads a page address goes through here.
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname;
  if (clean === '/ar') return { lang: 'ar', path: '/' };
  if (clean.startsWith('/ar/')) return { lang: 'ar', path: clean.slice(3) };
  return { lang: 'en', path: clean };
}
export function localize(path: string, lang: Lang) {
  if (lang === 'en') return path;
  return path === '/' ? '/ar' : `/ar${path}`;
}
// The current page without its language prefix, e.g. /students on both /students and /ar/students.
export const usePath = () => splitPath(useLocation().pathname).path;
