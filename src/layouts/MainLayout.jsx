import React, { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import GradualBlur from "../components/ui/GradualBlur";
import { Outlet } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const MainLayout = () => {
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const smootherRef = useRef(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

    const smoothValue = prefersReduced ? 0 : isTouch ? 0.6 : 1.3;

    const smoother = ScrollSmoother.create({
      wrapper: wrapperRef.current,
      content: contentRef.current,
      smooth: smoothValue,
      effects: true,
      normalizeScroll: true,
      ignoreMobileResize: true,
      fixedElements: ".navbar-fixed",
    });

    smootherRef.current = smoother;

    ScrollTrigger.refresh();

    let rafId = 0;
    const onResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("resize", onResize);
      try {
        smootherRef.current?.kill?.();
      } catch (e) {
        // swallow safely
      }
      smootherRef.current = null;
      try {
        ScrollTrigger.kill();
      } catch (e) {}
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
        <GradualBlur
          target="page"
          position="top"
          height="8rem"
          strength={1}
          divCount={6}
          curve="bezier"
          exponential={true}
          opacity={1}
          zIndex={40}
        />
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
