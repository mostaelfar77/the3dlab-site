import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider } from './lib/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home, Print, Shop, Examples, NotFound } from './pages/Pages';

// Old addresses keep working (the hosting also redirects them with a 301).
function Redirect({ to }: { to: string }) {
  const { search } = useLocation();
  const [path, q] = to.split('?');
  const params = new URLSearchParams(search); new URLSearchParams(q).forEach((v, k) => params.set(k, v));
  const s = params.toString();
  return <Navigate to={path + (s ? '?' + s : '')} replace />;
}

function Shell() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <>
      <Header />
      <main id="main" key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/print" element={<Print />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/examples" element={<Examples />} />
          <Route path="/students" element={<Redirect to="/examples?for=students" />} />
          <Route path="/individuals" element={<Redirect to="/examples?for=individuals" />} />
          <Route path="/business" element={<Redirect to="/examples?for=business" />} />
          <Route path="/work" element={<Redirect to="/examples" />} />
          <Route path="/collectors" element={<Redirect to="/shop" />} />
          <Route path="/quote" element={<Redirect to="/print" />} />
          <Route path="/lab" element={<Redirect to="/" />} />
          <Route path="/reject-bin" element={<Redirect to="/" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
