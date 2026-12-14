import { useEffect, useState } from 'react';

const ACTIVATION_OFFSET_PX = 148;
const BOTTOM_THRESHOLD_PX = 24;

/**
 * Tracks the active section ID reliably across short and tall sections
 * based on scroll position relative to the sticky navbar and bottom of page.
 */
export function useScrollSpy(sectionIds, enabled = true) {
  const [activeId, setActiveId] = useState(sectionIds[0] || 'home');

  useEffect(() => {
    if (!enabled || !sectionIds.length) {
      return undefined;
    }

    let frameId = 0;

    const updateActiveSection = () => {
      frameId = 0;

      const elements = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

      if (!elements.length) {
        return;
      }

      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (docHeight > window.innerHeight && scrollBottom >= docHeight - BOTTOM_THRESHOLD_PX) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      let currentId = elements[0].id;
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= ACTIVATION_OFFSET_PX) {
          currentId = element.id;
        } else {
          break;
        }
      }

      setActiveId(currentId);
    };

    const scheduleUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [sectionIds, enabled]);

  return [activeId, setActiveId];
}
