import React, { useEffect, useRef, useState } from "react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import GradualBlur from "../components/ui/GradualBlur";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const smootherRef = useRef(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let active = true;
    let initialized = false;
    let rafId = 0;
    let scrollTriggerApi = null;

    const onScrollCheck = () => {
      if (window.scrollY > 10) {
        setHasScrolled(true);
      }
    };

    const onResize = () => {
      if (!scrollTriggerApi) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        scrollTriggerApi?.refresh?.();
      });
    };

    const initSmoothScroll = async () => {
      if (initialized || !active) return;
      initialized = true;

      try {
        const [{ gsap }, { ScrollTrigger }, { ScrollSmoother }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/ScrollSmoother"),
        ]);
        if (!active || !wrapperRef.current || !contentRef.current) return;

        gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
        scrollTriggerApi = ScrollTrigger;

        const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
        const smoothValue = prefersReduced ? 0 : isTouch ? 0.6 : 1.3;

        smootherRef.current = ScrollSmoother.create({
          wrapper: wrapperRef.current,
          content: contentRef.current,
          smooth: smoothValue,
          effects: true,
          normalizeScroll: true,
          ignoreMobileResize: true,
          fixedElements: ".navbar-fixed",
        });

        ScrollTrigger.refresh();
      } catch {
        // fail gracefully
      }
    };

    const triggerEvents = ["wheel", "touchstart", "scroll", "keydown"];
    const onFirstInteraction = () => {
      triggerEvents.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
      initSmoothScroll();
    };

    triggerEvents.forEach((ev) =>
      window.addEventListener(ev, onFirstInteraction, { passive: true, once: true })
    );
    window.addEventListener("scroll", onScrollCheck, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const fallbackTimer = setTimeout(initSmoothScroll, 4500);

    return () => {
      active = false;
      clearTimeout(fallbackTimer);
      cancelAnimationFrame(rafId);
      triggerEvents.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
      window.removeEventListener("scroll", onScrollCheck);
      window.removeEventListener("resize", onResize);
      try {
        smootherRef.current?.kill?.();
      } catch {
        // swallow safely
      }
      smootherRef.current = null;
      try {
        scrollTriggerApi?.getAll?.().forEach((t) => t.kill());
      } catch {
        // swallow safely
      }
    };
  }, []);

  return (
    <>
      <div className="navbar-fixed">
        <Navbar
          isFixed={true}
          home
          about
          contact
          products
          login
          signup={false}
          logout={false}
        />
        {hasScrolled && (
          <GradualBlur
            target="page"
            position="top"
            height="8rem"
            strength={1}
            divCount={3}
            curve="bezier"
            exponential={true}
            opacity={1}
            zIndex={40}
          />
        )}
      </div>

      <div id="smooth-wrapper" ref={wrapperRef}>
        <div id="smooth-content" ref={contentRef}>
          <div className="relative min-h-screen w-full bg-black overflow-hidden">
            <Outlet />
          </div>
          <Footer />
        </div>
      </div>
    </>
  );
};

export default MainLayout;
