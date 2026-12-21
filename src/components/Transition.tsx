import { useCallback, type ReactNode, type MouseEvent, type AnchorHTMLAttributes } from 'react';
import { useNavigate } from 'react-router-dom';

// Plain client-side navigation: no curtain, no delay. Scrolls to the top (or to a #hash).
export function useGo() {
  const navigate = useNavigate();
  return useCallback((to: string) => {
    const [path, hash] = to.split('#');
    navigate(path || location.pathname + location.search);
    requestAnimationFrame(() => {
      if (hash) document.getElementById(hash)?.scrollIntoView();
      else window.scrollTo(0, 0);
    });
  }, [navigate]);
}

type TLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; children: ReactNode };
export function TLink({ to, children, onClick, ...rest }: TLinkProps) {
  const go = useGo();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); go(to);
  };
  return <a href={to} onClick={handle} {...rest}>{children}</a>;
}
