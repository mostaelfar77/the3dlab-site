import { useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { StoreProvider, useStore } from './lib/store';
import { LoadedCtx } from './lib/loaded';
import { usePath } from './lib/route';
import { applySeo } from './lib/seo';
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
  const path = usePath();
  const done = useCallback(() => setLoaded(true), []);
  const { lang } = useStore();
  // Title, description, share tags and canonical follow the page (the build writes the same ones into the HTML)
  useEffect(() => { applySeo(path, lang); }, [path, lang]);
  useEffect(() => { initScroll(); }, []);
  useEffect(() => { const id = setTimeout(() => ScrollTrigger.refresh(), 300); return () => clearTimeout(id); }, [path, loaded]);
  const page = (
    <Routes location={path}>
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
        <main id="main" key={path}>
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
