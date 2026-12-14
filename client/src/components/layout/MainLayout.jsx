import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import BackgroundEffects from './BackgroundEffects';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollToTop from '../common/ScrollToTop';

/**
 * Primary page layout wrapping route views with persistent ambient backgrounds,
 * sticky navigation, subtle page entrance, footer, and scroll restoration.
 */
export default function MainLayout() {
  const { pathname } = useLocation();

  return (
    <div className="relative flex min-h-dvh flex-col text-[var(--color-text-primary)]">
      <BackgroundEffects />
      <Navbar />
      <main id="main-content" className="flex-1">
        <motion.div
          key={pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
