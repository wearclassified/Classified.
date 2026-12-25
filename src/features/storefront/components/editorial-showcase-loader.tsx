"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Placeholder = () => (
  <div className="pb-6 pt-0 sm:pb-8 lg:pb-8" aria-hidden="true">
    <div className="h-[clamp(320px,82vw,380px)] w-full min-[541px]:h-[clamp(420px,62vw,520px)] md:h-[clamp(620px,48vw,720px)]" />
  </div>
);

const EditorialShowcaseSection = dynamic(
  () => import("./editorial-showcase-section").then((m) => m.EditorialShowcaseSection),
  { ssr: false, loading: Placeholder },
);

/**
 * Defers downloading and mounting the heavy interactive STREETWEAR. showcase
 * chunk (plus its stylesheet and display font) until near the viewport or
 * navigated to via hash.
 */
export function EditorialShowcaseLoader() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;

    if (
      window.location.hash === "#classified-streetwear-gyro" ||
      typeof IntersectionObserver === "undefined"
    ) {
      const id = window.requestAnimationFrame(() => setShouldLoad(true));
      return () => window.cancelAnimationFrame(id);
    }

    const el = wrapperRef.current;
    if (!el) return;

    const onHashChange = () => {
      if (window.location.hash === "#classified-streetwear-gyro") {
        setShouldLoad(true);
      }
    };
    window.addEventListener("hashchange", onHashChange);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      observer.disconnect();
    };
  }, [shouldLoad]);

  if (shouldLoad) {
    return <EditorialShowcaseSection />;
  }

  return (
    <div ref={wrapperRef} data-section-anchor="classified-streetwear-gyro">
      <Placeholder />
    </div>
  );
}
