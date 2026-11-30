import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { usePlans } from '../hooks/usePlans.js';
import { ROUTES } from '../utils/constants.js';
import { axiosClient } from '../api/axiosClient.js';
import { createMotionContext } from '../utils/gsapConfig.js';
import { LandingHeroSection } from '../components/landing/LandingHeroSection.jsx';
import { DisciplineMarquee } from '../components/landing/DisciplineMarquee.jsx';
import { DisciplinesEditorial } from '../components/landing/DisciplinesEditorial.jsx';
import { EcosystemShowcase } from '../components/landing/EcosystemShowcase.jsx';
import { PlatformMetricsStrip } from '../components/landing/PlatformMetricsStrip.jsx';
import { LandingMembershipsSection } from '../components/landing/LandingMembershipsSection.jsx';

/**
 * Public Landing Page (7-section Noir Iron & Cherry Crimson narrative arc).
 * Orchestrates GSAP + ScrollTrigger entrance, marquee, parallax, count-up, and card animations,
 * and triggers a non-blocking /health warm-up ping to mitigate free-tier backend cold starts.
 *
 * @returns {JSX.Element}
 */
export function PublicLandingPage() {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const marqueeTweenRef = useRef(null);

  const {
    categories,
    filteredPlans,
    selectedCategoryId,
    setSelectedCategoryId,
    isLoading,
    error,
  } = usePlans('all');

  useEffect(() => {
    // Non-blocking warm-up ping for Render free-tier backend
    axiosClient.get('/health', { timeout: 60000 }).catch(() => {});
  }, []);

  useLayoutEffect(() => {
    const cleanup = createMotionContext((gsap) => {
      // 1. Hero Entrance Stagger
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        stagger: 0.1,
      });

      // 2. Kinetic Discipline Marquee
      const marqueeEl = pageRef.current?.querySelector('.marquee-track');
      if (marqueeEl) {
        marqueeTweenRef.current = gsap.to(marqueeEl, {
          xPercent: -50,
          repeat: -1,
          ease: 'none',
          duration: 24,
        });
      }

      // 3. Editorial Discipline Row Reveals & Watermark/Media Parallax
      const rows = gsap.utils.toArray('.discipline-row');
      rows.forEach((row) => {
        gsap.from(row, {
          y: 36,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 80%',
            once: true,
          },
        });

        const watermark = row.querySelector('.discipline-watermark');
        if (watermark) {
          gsap.fromTo(
            watermark,
            { yPercent: -15 },
            {
              yPercent: 15,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            }
          );
        }

        const parallaxMedia = row.querySelector('.discipline-parallax');
        if (parallaxMedia) {
          gsap.fromTo(
            parallaxMedia,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            }
          );
        }
      });

      // 4. Platform Metrics Count-Up
      const counters = gsap.utils.toArray('.metric-countup');
      counters.forEach((counter) => {
        const targetVal = Number(counter.getAttribute('data-target') || 0);
        const state = { val: 0 };
        gsap.to(state, {
          val: targetVal,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: counter,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            counter.textContent = String(Math.round(state.val));
          },
        });
      });

      // 5. Membership Cards Stagger
      const pricingGrid = pageRef.current?.querySelector('.pricing-grid');
      if (pricingGrid) {
        gsap.from('.pricing-card', {
          y: 24,
          opacity: 0,
          duration: 0.55,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: pricingGrid,
            start: 'top 82%',
            once: true,
          },
        });
      }
    }, pageRef);

    return () => {
      marqueeTweenRef.current = null;
      cleanup();
    };
  }, []);

  const handleMarqueeHover = (paused) => {
    if (!marqueeTweenRef.current) return;
    if (paused) {
      marqueeTweenRef.current.pause();
    } else {
      marqueeTweenRef.current.play();
    }
  };

  const handleSelectPlan = (plan) => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD);
      return;
    }
    navigate(ROUTES.REGISTER, {
      state: { from: ROUTES.PLANS, selectedPlanId: plan.id },
    });
  };

  return (
    <div ref={pageRef} className="bg-[#0B0B0C] text-[#F4F4F5]">
      <LandingHeroSection isAuthenticated={isAuthenticated} role={role} />
      <DisciplineMarquee onHoverChange={handleMarqueeHover} />
      <DisciplinesEditorial />
      <EcosystemShowcase />
      <PlatformMetricsStrip />
      <LandingMembershipsSection
        categories={categories}
        filteredPlans={filteredPlans}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        isLoading={isLoading}
        error={error}
        onSelectPlan={handleSelectPlan}
      />
    </div>
  );
}

export default PublicLandingPage;
