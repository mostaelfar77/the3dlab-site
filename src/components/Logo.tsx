import lockup from '../assets/lockup.svg?raw';
import mark from '../assets/mark.svg?raw';

export function Logo({ height = 34, markOnly = false }: { height?: number; markOnly?: boolean }) {
  return (
    <span
      className="logo"
      aria-hidden="true"
      style={{ display: 'inline-block', height, lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: (markOnly ? mark : lockup).replace('<svg ', `<svg height="${height}" style="height:${height}px;width:auto;display:block" `) }}
    />
  );
}
