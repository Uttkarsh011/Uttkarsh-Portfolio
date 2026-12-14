import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { NAV_ITEMS } from './data/navigation';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import ProjectCaseStudy from './pages/ProjectCaseStudy';
import SectionPage from './pages/SectionPage';
import About from './sections/About';
import Projects from './sections/Projects';
import Resume from './sections/Resume';
import Skills from './sections/Skills';

const SUB_ROUTES = NAV_ITEMS.filter(
  (item) =>
    item.path !== '/' &&
    item.path !== '/about' &&
    item.path !== '/skills' &&
    item.path !== '/projects' &&
    item.path !== '/resume'
);

/**
 * Root application router and global reduced-motion configuration.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About headingAs="h1" />} />
            <Route path="/skills" element={<Skills headingAs="h1" />} />
            <Route path="/projects" element={<Projects headingAs="h1" />} />
            <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
            <Route path="/resume" element={<Resume headingAs="h1" />} />
            {SUB_ROUTES.map((item) => (
              <Route
                key={item.id}
                path={item.path}
                element={<SectionPage id={item.id} title={item.label} />}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
