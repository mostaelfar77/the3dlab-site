import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './lib/store';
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
import ClickSpark from './vendor/reactbits/ClickSpark';
import { finePointer } from './lib/device';
import { Home, Students, Individuals, Business, Collectors, Work, Lab, Quote, RejectBin, NotFound } from './pages/Pages';

function Shell() {
  const [loaded, setLoaded] = useState(false);
  const loc = useLocation();
  const done = useCallback(() => setLoaded(true), []);
  useEffect(() => { initScroll(); }, []);
  useEffect(() => { const id = setTimeout(() => ScrollTrigger.refresh(), 300); return () => clearTimeout(id); }, [loc.pathname, loaded]);
  const page = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/students" element={<Students />} />
      <Route path="/individuals" element={<Individuals />} />
      <Route path="/business" element={<Business />} />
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
          {finePointer ? <ClickSpark sparkColor={['#FF6A1A', '#FFD23F']} sparkCount={7} sparkRadius={22} sparkSize={9} duration={420}>{page}</ClickSpark> : page}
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
