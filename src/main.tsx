import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

// The Claude preview runs in a sandboxed frame, so it routes in memory; the real site uses the URL.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import './styles/global.css';
import App from './App';
import { lite, whenQuiet } from './lib/device';
import { initAnalytics } from './lib/analytics';

initAnalytics();
if (lite) document.documentElement.classList.add('lite');
// Fetch the 3D engine while nothing is happening, so scrolling to a scene doesn't stop to load it.
if (!import.meta.env.VITE_PREVIEW) addEventListener('load', () => setTimeout(() => whenQuiet(() => { void import('./three/Scene'); }), 2500), { once: true });

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// The HTML arrives pre-built (scripts/prerender.mjs) for search engines and link previews; React then takes over #root.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
);
