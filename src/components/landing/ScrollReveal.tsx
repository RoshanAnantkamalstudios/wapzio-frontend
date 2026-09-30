"use client";

import React, { useEffect, useRef, useState } from "react";

export type AnimationVariant =
  | "card"
  | "scale-up"
  | "fade-up"
  | "fade"
  | "slide-left"
  | "slide-right"
  | "zoom";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // in ms
  duration?: number; // in ms
  variant?: AnimationVariant;
  direction?: "up" | "down" | "left" | "right" | "fade";
  threshold?: number;
  once?: boolean;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = "",
  delay = 0,
  duration = 850,
  variant,
  direction,
  threshold = 0.08,
  once = true,
}) => {
  // Resolve variant or direction fallback
  const resolvedVariant: AnimationVariant =
    variant ||
    (direction === "up"
      ? "fade-up"
      : direction === "left"
        ? "slide-left"
        : direction === "right"
          ? "slide-right"
          : direction === "fade"
            ? "fade"
            : "card");
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = domRef.current;
    if (!current) return;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      {
        threshold,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(current);

    return () => {
      if (current) observer.unobserve(current);
    };
  }, [threshold, once]);

  const getHiddenClasses = () => {
    switch (resolvedVariant) {
      case "card":
        return "opacity-0 translate-y-14 scale-[0.94] blur-[1px]";
      case "scale-up":
        return "opacity-0 scale-[0.92] translate-y-10";
      case "fade-up":
        return "opacity-0 translate-y-12";
      case "slide-left":
        return "opacity-0 translate-x-4 sm:translate-x-8 scale-[0.98]";
      case "slide-right":
        return "opacity-0 -translate-x-4 sm:-translate-x-8 scale-[0.98]";
      case "zoom":
        return "opacity-0 scale-90";
      case "fade":
        return "opacity-0";
      default:
        return "opacity-0 translate-y-12 scale-[0.95]";
    }
  };

  const getVisibleClasses = () => {
    return "opacity-100 translate-y-0 translate-x-0 scale-100 blur-0";
  };

  return (
    <div
      ref={domRef}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
      }}
      className={`transition-all ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity,filter] ${isVisible ? getVisibleClasses() : getHiddenClasses()
        } ${className}`}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
