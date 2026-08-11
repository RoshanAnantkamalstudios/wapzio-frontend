"use client";

import { ReactNode, useEffect } from "react";
import Lenis from "lenis";
// Required by Lenis. Its first rule is `html.lenis, html.lenis body { height: auto }`,
// which undoes the `h-full` (height: 100%) that layout.tsx puts on <html> and <body>.
// Without it the body stays pinned to viewport height, Lenis under-measures the scroll
// limit, and the page stops scrolling just short of the footer's true bottom.
import "lenis/dist/lenis.css";

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 2,
    });

    let rafId = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    });

    // The landing page renders a loader first and swaps in the real sections once the
    // API responds, so the document grows well after Lenis measured it. Re-measure when
    // the content box changes, and again once late assets (images, fonts) settle.
    const resizeObserver = new ResizeObserver(() => lenis.resize());
    resizeObserver.observe(document.documentElement);
    if (document.body) resizeObserver.observe(document.body);

    const handleLoad = () => lenis.resize();
    window.addEventListener("load", handleLoad);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("load", handleLoad);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
