"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type SectionRevealProps = {
  children: ReactNode;
  delayMs?: number;
  className?: string;
};

/**
 * Bidirectional GPU-composited section reveal:
 * - Fades up from below when landing in view or scrolling down into the section.
 * - Fades down when scrolling back up so the section exits below the viewport.
 */
export function SectionReveal({
  children,
  delayMs = 0,
  className = "",
}: SectionRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      el.dataset.sectionReveal = "visible";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.sectionReveal = "visible";
          } else {
            // Derive viewport height from rootBounds (bottom = 0.9 * vh for -10% margin) to avoid forced reflow reads.
            const vh = entry.rootBounds ? entry.rootBounds.bottom / 0.9 : window.innerHeight;
            if (entry.boundingClientRect.top > vh * 0.65) {
              // Section exited below the viewport while scrolling up -> fade down
              el.dataset.sectionReveal = "pending";
            }
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    const rafId = window.requestAnimationFrame(() => {
      observer.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  const style = delayMs
    ? ({ "--section-reveal-delay": `${delayMs}ms` } as CSSProperties)
    : undefined;

  return (
    <div
      ref={containerRef}
      data-section-reveal="pending"
      style={style}
      className={className}
    >
      {children}
    </div>
  );
}
