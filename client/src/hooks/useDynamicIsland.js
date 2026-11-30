import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createMotionContext } from '../utils/gsapConfig.js';

const SCROLL_CONTRACT_THRESHOLD = 100;
const EXTRA_SCROLL_BEFORE_RECONTRACT = 60;
const MORPH_DURATION_SECONDS = 0.6;

/**
 * Shared Dynamic Island scroll-morphing navigation state & FLIP GSAP controller.
 *
 * - Top of page (`scrollY <= 100px`): default expanded floating pill bar.
 * - Scrolled down (`scrollY > 100px`): smoothly contracts into compact centered pill unless manually expanded.
 * - Clicking outside, pressing `Escape`, or scrolling `> 60px` after expanding contracts smoothly back to pill.
 * - Scrolling back to top (`<= 100px`) restores the default expanded bar cleanly.
 *
 * Uses live bounding-rect FLIP animation across `width` and `height` (`0.6s`) so both
 * contraction and expansion glide smoothly without snapping.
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
  const prevRectRef = useRef({ width: 0, height: 0 });
  const isManualExpandedRef = useRef(isManualExpanded);

  const isScrolled = scrollY > SCROLL_CONTRACT_THRESHOLD;
  const isContracted = isScrolled && !isManualExpanded;
  const isContractedRef = useRef(isContracted);

  isManualExpandedRef.current = isManualExpanded;
  isContractedRef.current = isContracted;

  const snapshotRect = useCallback(() => {
    const el = islandRef?.current;
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      prevRectRef.current = { width: rect.width, height: rect.height };
    }
  }, [islandRef]);

  const expand = useCallback(() => {
    if (isContractedRef.current) {
      snapshotRect();
    }
    expandAnchorYRef.current = typeof window !== 'undefined' ? window.scrollY || 0 : 0;
    setIsManualExpanded(true);
  }, [snapshotRect]);

  const contract = useCallback(() => {
    if (!isContractedRef.current) {
      snapshotRect();
    }
    setIsManualExpanded(false);
  }, [snapshotRect]);

  // Reset manual expand override across route transitions
  useEffect(() => {
    if (!isContractedRef.current) {
      snapshotRect();
    }
    setIsManualExpanded(false);
  }, [pathname, snapshotRect]);

  // Passive scroll listener managing top threshold & post-expand >60px re-contraction
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleScroll = () => {
      const currentY = window.scrollY || 0;
      const nextScrolled = currentY > SCROLL_CONTRACT_THRESHOLD;
      let nextManual = isManualExpandedRef.current;

      if (currentY <= SCROLL_CONTRACT_THRESHOLD) {
        nextManual = false;
      } else if (
        nextManual &&
        Math.abs(currentY - expandAnchorYRef.current) > EXTRA_SCROLL_BEFORE_RECONTRACT
      ) {
        nextManual = false;
      }

      const nextContracted = nextScrolled && !nextManual;
      if (nextContracted !== isContractedRef.current) {
        snapshotRect();
      }

      setScrollY(currentY);
      if (nextManual !== isManualExpandedRef.current) {
        setIsManualExpanded(nextManual);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [snapshotRect]);

  // Dismiss manually expanded bar on outside click or Escape key
  useEffect(() => {
    if (!isManualExpanded || !isScrolled) return undefined;

    const handleMouseDown = (e) => {
      if (islandRef?.current && !islandRef.current.contains(e.target)) {
        if (!isContractedRef.current) {
          snapshotRect();
        }
        setIsManualExpanded(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!isContractedRef.current) {
          snapshotRect();
        }
        setIsManualExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isManualExpanded, isScrolled, islandRef, snapshotRect]);

  // GSAP FLIP width/height morph transition + staggered content entrance (prefers-reduced-motion aware)
  useLayoutEffect(() => {
    const el = islandRef?.current;
    if (!el) return undefined;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      snapshotRect();
      return undefined;
    }

    const prevRect = prevRectRef.current;
    const targetRect =
      typeof el.getBoundingClientRect === 'function'
        ? el.getBoundingClientRect()
        : { width: 0, height: 0 };

    const canFlipDimensions =
      prevRect.width > 0 &&
      prevRect.height > 0 &&
      targetRect.width > 0 &&
      targetRect.height > 0 &&
      (Math.abs(prevRect.width - targetRect.width) > 1 ||
        Math.abs(prevRect.height - targetRect.height) > 1);

    const cleanup = createMotionContext((gsap) => {
      if (canFlipDimensions) {
        gsap.fromTo(
          el,
          {
            width: prevRect.width,
            height: prevRect.height,
            overflow: 'hidden',
          },
          {
            width: targetRect.width,
            height: targetRect.height,
            duration: MORPH_DURATION_SECONDS,
            ease: 'power3.inOut',
            clearProps: 'width,height,overflow',
          }
        );
      } else {
        gsap.fromTo(
          el,
          { opacity: 0.88 },
          {
            opacity: 1,
            duration: MORPH_DURATION_SECONDS,
            ease: 'power3.inOut',
            clearProps: 'opacity',
          }
        );
      }

      if (isContracted) {
        const pillTrigger = el.querySelector('button');
        if (pillTrigger) {
          gsap.fromTo(
            pillTrigger,
            { opacity: 0.3, scale: 0.9 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.38,
              delay: 0.14,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      } else {
        const items = el.querySelectorAll('.island-nav-item');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: -4 },
            {
              opacity: 1,
              y: 0,
              duration: 0.35,
              delay: 0.14,
              stagger: 0.03,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }
    }, islandRef);

    if (targetRect.width > 0 && targetRect.height > 0) {
      prevRectRef.current = { width: targetRect.width, height: targetRect.height };
    }

    return cleanup;
  }, [isContracted, islandRef, snapshotRect]);

  return {
    isScrolled,
    isContracted,
    isManualExpanded,
    expand,
    contract,
  };
}

export default useDynamicIsland;
