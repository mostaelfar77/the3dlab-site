import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './lib/store';
import { LoadedCtx } from './lib/loaded';
import { initScroll, ScrollTrigger } from './lib/scroll';
import { TransitionProvider } from './components/Transition';
import { Loader } from './components/Loader';
import { Cursor } from './components/Cursor';
import { Background } from './components/Background';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Kubo } from './components/Kubo';
import { Keys } from './components/Keys';
import { Home, Students, Individuals, Business, Collectors, Work, Lab, Quote, RejectBin, NotFound } from './pages/Pages';

function Shell() {
  const [loaded, setLoaded] = useState(false);
  const loc = useLocation();
  const done = useCallback(() => setLoaded(true), []);
  const { t, lang } = useStore();
  // Each page gets its own browser-tab title (it was the same everywhere)
  useEffect(() => {
    const keys: Record<string, keyof typeof t.nav> = {
      '/students': 'students', '/individuals': 'individuals', '/business': 'business', '/shop': 'collectors',
      '/collectors': 'collectors', '/work': 'work', '/lab': 'lab', '/quote': 'quote',
    };
    const k = keys[loc.pathname];
    document.title = k ? `${t.nav[k]} | The3DLab` : t.meta.title;
  }, [loc.pathname, lang, t]);
  useEffect(() => { initScroll(); }, []);
  useEffect(() => { const id = setTimeout(() => ScrollTrigger.refresh(), 300); return () => clearTimeout(id); }, [loc.pathname, loaded]);
  const page = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/students" element={<Students />} />
      <Route path="/individuals" element={<Individuals />} />
      <Route path="/business" element={<Business />} />
      <Route path="/shop" element={<Collectors />} />
      <Route path="/collectors" element={<Collectors />} />
      <Route path="/work" element={<Work />} />
      <Route path="/lab" element={<Lab />} />
      <Route path="/quote" element={<Quote />} />
      <Route path="/reject-bin" element={<RejectBin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
  return (
    <LoadedCtx.Provider value={loaded}>
      <TransitionProvider>
        <Background />
        <Header />
        <main id="main" key={loc.pathname}>
          {page}
        </main>
        <Footer />
        <Kubo />
        <Keys />
        <Cursor />
        {!loaded && <Loader onDone={done} />}
      </TransitionProvider>
    </LoadedCtx.Provider>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
