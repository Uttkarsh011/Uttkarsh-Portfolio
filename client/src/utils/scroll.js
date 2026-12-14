/**
 * Returns 'auto' when the user prefers reduced motion, otherwise 'smooth'.
 */
export function getPreferredScrollBehavior() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'auto';
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/**
 * Scrolls to a section ID with extra clearance below the sticky navbar.
 */
export function scrollToSectionById(sectionId, extraOffset = 24) {
  const element = document.getElementById(sectionId);
  if (!element) {
    return false;
  }

  const header = document.querySelector('header');
  const headerHeight = header ? header.getBoundingClientRect().height : 64;
  const top = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY - (headerHeight + extraOffset)
  );

  window.scrollTo({ top, behavior: getPreferredScrollBehavior() });
  return true;
}
