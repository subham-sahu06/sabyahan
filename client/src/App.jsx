import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router';
import { ComingSoon } from './pages/ComingSoon.jsx';
import { Home } from './pages/Home.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { Notes } from './pages/Notes.jsx';
import { Pyq } from './pages/Pyq.jsx';
import { Research } from './pages/Research.jsx';
import { Search } from './pages/Search.jsx';
import { UploadNotes } from './pages/UploadNotes.jsx';

const Admin = lazy(() => import('./pages/Admin.jsx'));

function ScrollToTop() {
  const navigation = useNavigationType();
  // Mid and End Semester are two tabs of one page, so switching keeps the place.
  const pathname = useLocation().pathname.replace(/^\/pyq\/(mid|end)(?=\/|$)/, '/pyq');
  useEffect(() => {
    // Going back returns to where the student was. The browser does that by itself.
    if (navigation !== 'POP') window.scrollTo(0, 0);
    // Only a new page scrolls, not a new choice on the same page.
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/notes/upload" element={<UploadNotes />} />
          <Route path="/search" element={<Search />} />
          <Route path="/pyq" element={<Navigate to="/pyq/mid" replace />} />
          <Route path="/pyq/:part/:stream?/:semester?/:branch?" element={<Pyq />} />
          <Route path="/research/:tab?" element={<Research />} />
          <Route path="/people" element={<ComingSoon name="People" text="Faculty and batch coordinators, with cabin and meeting time" />} />
          <Route path="/career" element={<ComingSoon name="Career" text="What your branch leads to and what to learn" />} />
          <Route path="/opportunities" element={<ComingSoon name="Opportunities" text="Internships and ways to earn, with last dates" />} />
          <Route path="/admin" element={<Admin section="notes" />} />
          <Route path="/admin/pyq/:part?" element={<Admin section="pyq" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
