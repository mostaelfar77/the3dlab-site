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

## Search and sharing
- English lives at `/`, Arabic at `/ar`. The build (`scripts/prerender.mjs`) writes a finished HTML file for every page in both languages, a real 404 page and the sitemap.
- Titles, descriptions and share images per page are in `src/lib/seo.ts`; the images are in `public/og/`.
- New page: add the route in `src/App.tsx` and an entry in `src/lib/seo.ts`.
- Visits are counted with Vercel Web Analytics. Taps that open WhatsApp show up as views of `/go/whatsapp/<page>`.

## Easter eggs
Type `kubo`. Click Kubo 7 times. ↑↑↓↓←→←→BA. Press `?`.
