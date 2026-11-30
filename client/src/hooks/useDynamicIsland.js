import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createMotionContext } from '../utils/gsapConfig.js';

const SCROLL_CONTRACT_THRESHOLD = 100;
const EXTRA_SCROLL_BEFORE_RECONTRACT = 60;

/**
 * Shared Dynamic Island scroll-morphing navigation state & GSAP controller.
 *
 * - Top of page (`scrollY <= 100px`): default expanded floating pill bar.
 * - Scrolled down (`scrollY > 100px`): contracts into compact centered pill unless manually expanded.
 * - Clicking outside, pressing `Escape`, or scrolling `> 60px` after expanding contracts back to pill.
 * - Scrolling back to top (`<= 100px`) restores the default expanded bar cleanly.
 *
 * @param {{ islandRef: React.RefObject<HTMLElement>, pathname?: string }} options
 */
export function useDynamicIsland({ islandRef, pathname = '' } = {}) {
  const [scrollY, setScrollY] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY || 0 : 0
  );
  const [isManualExpanded, setIsManualExpanded] = useState(false);
  const expandAnchorYRef = useRef(0);
  const hasMountedRef = useRef(false);

  const isScrolled = scrollY > SCROLL_CONTRACT_THRESHOLD;
  const isContracted = isScrolled && !isManualExpanded;

  const expand = useCallback(() => {
    expandAnchorYRef.current = typeof window !== 'undefined' ? window.scrollY || 0 : 0;
    setIsManualExpanded(true);
  }, []);

  const contract = useCallback(() => {
    setIsManualExpanded(false);
  }, []);

  // Reset manual expand override across route transitions
  useEffect(() => {
    setIsManualExpanded(false);
  }, [pathname]);

  // Passive scroll listener managing top threshold & post-expand >60px re-contraction
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      setScrollY(currentY);

      if (currentY <= SCROLL_CONTRACT_THRESHOLD) {
        setIsManualExpanded(false);
        return;
      }

      if (
        isManualExpanded &&
        currentY - expandAnchorYRef.current > EXTRA_SCROLL_BEFORE_RECONTRACT
      ) {
        setIsManualExpanded(false);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isManualExpanded]);

  // Dismiss manually expanded bar on outside click or Escape key
  useEffect(() => {
    if (!isManualExpanded || !isScrolled) return undefined;

    const handleMouseDown = (e) => {
      if (islandRef?.current && !islandRef.current.contains(e.target)) {
        setIsManualExpanded(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsManualExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isManualExpanded, isScrolled, islandRef]);

  // GSAP morph transition + staggered nav entrance (prefers-reduced-motion aware)
  useLayoutEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return undefined;
    }

    if (!islandRef?.current) return undefined;

    const cleanup = createMotionContext((gsap) => {
      gsap.fromTo(
        islandRef.current,
        {
          scaleX: isContracted ? 1.12 : 0.78,
          scaleY: isContracted ? 1.06 : 0.94,
          opacity: 0.88,
        },
        {
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      if (!isContracted) {
        const items = islandRef.current.querySelectorAll('.island-nav-item');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: -4 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              stagger: 0.04,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }
    }, islandRef);

    return cleanup;
  }, [isContracted, islandRef]);

  return {
    isScrolled,
    isContracted,
    isManualExpanded,
    expand,
    contract,
  };
}

export default useDynamicIsland;
