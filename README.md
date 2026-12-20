# The3DLab website

Precision, printed. The site for The3DLab, a 3D printing lab in New Cairo.

- **Stack:** React + TypeScript (Vite), GSAP + ScrollTrigger, Lenis smooth scroll, Three.js via React Three Fiber, Matter.js physics, React Bits components (Magnet, ClickSpark, VariableProximity; see `src/vendor/reactbits/LICENSE.md`).
- **Brand:** tokens mirror the "The3DLab" brand book: navy `#101B3D`, signal orange `#FF6A1A`, yellow `#FFD23F`, off-white `#F4F6FA`; Geist, Geist Mono, IBM Plex Sans Arabic.

## Change the facts
Phone number, Instagram, materials, turnaround and the optional email copy of quote requests live in `src/config.ts`. All copy (English and Arabic) is in `src/lib/strings.ts`.

## Run it
```
npm install
npm run dev      # local preview
npm run build    # production build into dist/
```
Vercel builds it on every push (framework: Vite, output: `dist`).

## Easter eggs
Type `kubo`. Click Kubo 7 times. ↑↑↓↓←→←→BA. Press `?`.
