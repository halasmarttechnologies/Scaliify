"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    let rafId: number | null = null;

    function start() {
      if (lenisRef.current) return;

      const lenis = new Lenis({
        // Slightly faster than 1.2 to feel snappier without losing smoothness
        duration: 1.0,
        // Expo-out easing — feels more natural and premium
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        // Slightly reduced touch multiplier — prevents over-scrolling on mobile
        touchMultiplier: 1.2,
        infinite: false,
        // Let scrollable overlays (modals, mobile nav drawer) scroll themselves
        // instead of the page behind them.
        allowNestedScroll: true,
      });

      lenisRef.current = lenis;

      // Use a single persistent RAF loop — avoids spawning multiple loops
      function raf(time: number) {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      }
      rafId = requestAnimationFrame(raf);
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lenisRef.current?.destroy();
      lenisRef.current = null;
    }

    // Hijacking scroll is exactly what "reduce motion" asks us not to do, and
    // the permanent RAF loop is a measurable INP cost on low-end devices.
    function sync() {
      if (media.matches) stop();
      else start();
    }

    sync();
    media.addEventListener("change", sync);

    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <>{children}</>;
}
