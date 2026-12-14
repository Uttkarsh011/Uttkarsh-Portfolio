import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Menu, X } from 'lucide-react';
import { BRAND_MARK, NAV_ITEMS } from '../../data/navigation';
import { useScrollSpy } from '../../hooks/useScrollSpy';
import { cn } from '../../utils/cn';
import { getPreferredScrollBehavior, scrollToSectionById } from '../../utils/scroll';
import PageContainer from '../common/PageContainer';
import PrimaryButton from '../common/PrimaryButton';

/**
 * Sticky responsive navigation bar featuring active section tracking,
 * smooth scrolling, accessible keyboard controls, mobile drawer, and Resume shortcut.
 */
export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef(null);

  const isHomeRoute = pathname === '/';
  const sectionIds = useMemo(
    () => [
      'home',
      'about',
      'skills',
      'projects',
      'education',
      'certifications',
      'learning',
      'progress',
      'resume',
      'contact',
    ],
    []
  );
  const [spyActiveId, setSpyActiveId] = useScrollSpy(sectionIds, isHomeRoute);

  const activeNavId = useMemo(() => {
    if (isHomeRoute) {
      if (
        spyActiveId === 'education' ||
        spyActiveId === 'certifications' ||
        spyActiveId === 'learning'
      ) {
        return 'projects';
      }
      return spyActiveId;
    }
    const matched = NAV_ITEMS.find((item) =>
      item.path === '/'
        ? pathname === '/'
        : pathname === item.path || pathname.startsWith(`${item.path}/`)
    );
    return matched ? matched.id : '';
  }, [isHomeRoute, pathname, spyActiveId]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (event, item) => {
    event.preventDefault();
    setMobileOpen(false);

    if (isHomeRoute) {
      if (scrollToSectionById(item.id)) {
        setSpyActiveId(item.id);
        window.history.replaceState(null, '', item.id === 'home' ? '/' : `/#${item.id}`);
        return;
      }
      navigate(item.path);
      return;
    }

    navigate(item.id === 'home' ? '/' : `/#${item.id}`);
  };

  const handleBrandClick = (event) => {
    setMobileOpen(false);
    if (isHomeRoute) {
      event.preventDefault();
      setSpyActiveId('home');
      window.scrollTo({ top: 0, behavior: getPreferredScrollBehavior() });
      window.history.replaceState(null, '', '/');
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-[var(--transition-base)] backdrop-blur-md',
        scrolled
          ? 'border-[var(--color-border-subtle)] bg-[var(--color-bg-nav)] shadow-[var(--shadow-nav)]'
          : 'border-transparent bg-[var(--color-bg-nav-top)]'
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-[var(--radius-md)] focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--color-text-on-accent)]"
      >
        Skip to main content
      </a>

      <PageContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            onClick={handleBrandClick}
            className="group inline-flex min-w-0 shrink-0 items-center gap-2 font-[family-name:var(--font-heading)] text-sm font-bold tracking-[0.06em] text-[var(--color-text-primary)] uppercase sm:text-base"
          >
            <span
              className="size-2 shrink-0 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)] transition-transform duration-[var(--transition-fast)] group-hover:scale-125"
              aria-hidden="true"
            />
            <span className="truncate">{BRAND_MARK}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeNavId === item.id;
                return (
                  <li key={item.id}>
                    <motion.a
                      href={item.id === 'home' ? '/' : `/#${item.id}`}
                      onClick={(event) => handleNavClick(event, item)}
                      aria-current={isActive ? 'location' : undefined}
                      whileHover={{ y: -1 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        'relative inline-flex items-center rounded-[var(--radius-pill)] px-3.5 py-2 text-sm font-medium transition-colors duration-[var(--transition-fast)]',
                        isActive
                          ? 'text-[var(--color-text-primary)]'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="desktop-nav-active"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 -z-10 rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)]"
                        />
                      ) : null}
                      <span>{item.label}</span>
                    </motion.a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop Resume Shortcut + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <PrimaryButton
                href="/#resume"
                size="sm"
                icon={FileText}
                onClick={(event) =>
                  handleNavClick(event, { id: 'resume', label: 'Resume', path: '/resume' })
                }
              >
                Resume
              </PrimaryButton>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border-accent)] hover:text-[var(--color-accent)] lg:hidden"
            >
              {mobileOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </PageContainer>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-x-0 top-16 bottom-0 z-40 bg-[var(--color-bg-backdrop)] backdrop-blur-xs lg:hidden"
            />

            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-50 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] shadow-[var(--shadow-nav)] lg:hidden"
            >
              <PageContainer className="py-4">
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeNavId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={item.id === 'home' ? '/' : `/#${item.id}`}
                          onClick={(event) => handleNavClick(event, item)}
                          aria-current={isActive ? 'location' : undefined}
                          className={cn(
                            'flex items-center justify-between rounded-[var(--radius-md)] px-4 py-2.5 text-sm font-medium transition-colors',
                            isActive
                              ? 'border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]'
                          )}
                        >
                          <span>{item.label}</span>
                          {isActive ? (
                            <span
                              className="size-1.5 rounded-full bg-[var(--color-accent)]"
                              aria-hidden="true"
                            />
                          ) : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-4 sm:hidden">
                  <PrimaryButton
                    href="/#resume"
                    size="md"
                    icon={FileText}
                    className="w-full"
                    onClick={(event) =>
                      handleNavClick(event, { id: 'resume', label: 'Resume', path: '/resume' })
                    }
                  >
                    Open Resume
                  </PrimaryButton>
                </div>
              </PageContainer>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
