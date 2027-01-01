import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router';
import { LightField } from './components/Light.jsx';
import { ComingSoon } from './pages/ComingSoon.jsx';
import { Home } from './pages/Home.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Notes } from './pages/Notes.jsx';
import { Opportunities } from './pages/Opportunities.jsx';
import { People } from './pages/People.jsx';
import { Pyq } from './pages/Pyq.jsx';
import { Research } from './pages/Research.jsx';
import { Search } from './pages/Search.jsx';
import { UploadNotes } from './pages/UploadNotes.jsx';

const Admin = lazy(() => import('./pages/Admin.jsx'));
const Solved = lazy(() => import('./pages/Solved.jsx'));

function ScrollToTop() {
  const navigation = useNavigationType();
  // Mid and End Semester are two tabs of one page, so switching keeps the place.
  const { pathname: full, hash } = useLocation();
  const pathname = full.replace(/^\/pyq\/(mid|end)(?=\/|$)/, '/pyq');
  useEffect(() => {
    // A link like /people#coordinators opens the page at that part.
    const part = hash && document.getElementById(hash.slice(1));
    if (part) part.scrollIntoView();
    // Going back returns to where the student was. The browser does that by itself.
    else if (navigation !== 'POP') window.scrollTo(0, 0);
    // Only a new page scrolls, not a new choice on the same page.
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <LightField />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/notes/upload" element={<UploadNotes />} />
          <Route path="/search" element={<Search />} />
          <Route path="/pyq" element={<Navigate to="/pyq/mid" replace />} />
          <Route path="/pyq/solved/:university/:subject/:topic?" element={<Solved />} />
          <Route path="/pyq/:part/:university?/:stream?/:semester?/:branch?" element={<Pyq />} />
          <Route path="/research/:tab?" element={<Research />} />
          <Route path="/people" element={<People />} />
          <Route path="/career" element={<ComingSoon name="Career" text="What your branch leads to and what to learn" />} />
          <Route path="/opportunities/:slug?" element={<Opportunities />} />
          <Route path="/admin" element={<Admin section="notes" />} />
          <Route path="/admin/pyq/:part?" element={<Admin section="pyq" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
