// The brand cube, drawn in SVG from the same construction as the logo (brand book: Logo).
import type { Mood } from '../lib/kubo';

const C30 = Math.cos(Math.PI / 6);
const NAVY = '#101B3D';

function Eyes({ mood, look = [0, 0] }: { mood: Mood; look?: [number, number] }) {
  const [lx, ly] = look; // -1..1
  const px = lx * 5, py = ly * 6;
  const W = '#fff';
  switch (mood) {
    case 'sleep':
      return <path d="M17 50 q12 10 24 0 M57 50 q12 10 24 0" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />;
    case 'wink':
      return (<g>
        <rect x="16" y="22" width="26" height="44" rx="13" fill={W} /><circle cx={29 + px} cy={44 + py} r="9.5" fill={NAVY} />
        <path d="M56 46 q13 -12 26 0" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
        <path d="M34 78 q14 10 30 -3" fill="none" stroke={NAVY} strokeWidth="5.5" strokeLinecap="round" />
      </g>);
    case 'smug':
      return (<g>
        <rect x="16" y="34" width="26" height="30" rx="13" fill={W} /><rect x="56" y="34" width="26" height="30" rx="13" fill={W} />
        <circle cx={33 + px * .6} cy={52 + py * .3} r="8" fill={NAVY} /><circle cx={73 + px * .6} cy={52 + py * .3} r="8" fill={NAVY} />
        <rect x="12" y="26" width="34" height="15" fill="#FF6A1A" /><rect x="52" y="26" width="34" height="15" fill="#FF6A1A" />
        <path d="M14 41 h30 M54 41 h30" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
        <path d="M38 79 q16 5 28 -8" fill="none" stroke={NAVY} strokeWidth="5.5" strokeLinecap="round" />
      </g>);
    case 'wow':
      return (<g>
        <circle cx="29" cy="42" r="17" fill={W} /><circle cx="70" cy="42" r="17" fill={W} />
        <circle cx={29 + px * .8} cy={42 + py * .8} r="7" fill={NAVY} /><circle cx={70 + px * .8} cy={42 + py * .8} r="7" fill={NAVY} />
        <ellipse cx="50" cy="78" rx="7" ry="9" fill={NAVY} />
      </g>);
    case 'focus':
      return (<g>
        <rect x="16" y="38" width="26" height="24" rx="12" fill={W} /><rect x="56" y="38" width="26" height="24" rx="12" fill={W} />
        <circle cx={31 + px} cy={50 + py * .2} r="8" fill={NAVY} /><circle cx={71 + px} cy={50 + py * .2} r="8" fill={NAVY} />
        <path d="M14 30 l28 6 M84 30 l-28 6" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
        <path d="M42 78 h18" stroke={NAVY} strokeWidth="5.5" strokeLinecap="round" />
      </g>);
    case 'dizzy':
      return (<g fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round">
        <path d="M22 36 l16 16 M38 36 l-16 16 M60 36 l16 16 M76 36 l-16 16" />
        <path d="M34 80 q6 -6 12 0 t12 0 t12 0" />
      </g>);
    default:
      return (<g>
        <rect x="16" y="22" width="26" height="44" rx="13" fill={W} /><rect x="56" y="22" width="26" height="44" rx="13" fill={W} />
        <g className="iso-pupils"><circle cx={29 + px} cy={44 + py} r="9.5" fill={NAVY} /><circle cx={69 + px} cy={44 + py} r="9.5" fill={NAVY} />
        <circle cx={32 + px} cy={40 + py} r="3" fill={W} /><circle cx={72 + px} cy={40 + py} r="3" fill={W} /></g>
      </g>);
  }
}

export function IsoCube({
  size = 200, layers = 7, mood, curl = true, look, className, title,
}: { size?: number; layers?: number; mood?: Mood | null; curl?: boolean; look?: [number, number]; className?: string; title?: string }) {
  const s = 72, w = s * C30, cx = 100, cy = 112;
  const P = (x: number, y: number) => `${(cx + x).toFixed(2)},${(cy + y).toFixed(2)}`;
  const top = [P(0, -s), P(w, -s / 2), P(0, 0), P(-w, -s / 2)].join(' ');
  const left = [P(-w, -s / 2), P(0, 0), P(0, s), P(-w, s / 2)].join(' ');
  const right = [P(0, 0), P(w, -s / 2), P(w, s / 2), P(0, s)].join(' ');
  const lines = [];
  for (let k = 1; k < layers; k++) {
    const dy = (k * s) / layers;
    lines.push(<line key={'a' + k} className="iso-layer-l" x1={cx - w} y1={cy - s / 2 + dy} x2={cx} y2={cy + dy} stroke="#E85A0E" strokeWidth="1.3" />);
    lines.push(<line key={'b' + k} className="iso-layer-r" x1={cx} y1={cy + dy} x2={cx + w} y2={cy - s / 2 + dy} stroke="#B04209" strokeWidth="1.3" />);
  }
  const L0x = cx - w, L0y = cy - s / 2;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g strokeLinejoin="round">
        <polygon className="iso-left" points={left} fill="#FF6A1A" stroke="#FF6A1A" strokeWidth="4.3" />
        <polygon className="iso-right" points={right} fill="#D2500C" stroke="#D2500C" strokeWidth="4.3" />
        {lines}
        <polygon className="iso-top" points={top} fill="#FFD23F" stroke="#FFD23F" strokeWidth="4.3" />
        {mood && (
          <g className="iso-face" transform={`matrix(${(w / 100).toFixed(4)},${(s / 2 / 100).toFixed(4)},0,${(s / 100).toFixed(4)},${L0x.toFixed(2)},${L0y.toFixed(2)})`}>
            <Eyes mood={mood} look={look} />
          </g>
        )}
        {curl && (
          <path className="iso-curl" d={`M${cx + 3.6} ${cy - s - 1.4} c 1.4 -15.8 20.2 -14.4 14.4 -25.9 c -3.6 -7.2 -11.5 -2.9 -7.2 2.9`}
            fill="none" stroke="#FFD23F" strokeWidth="3.3" strokeLinecap="round" pathLength={1} />
        )}
      </g>
    </svg>
  );
}
