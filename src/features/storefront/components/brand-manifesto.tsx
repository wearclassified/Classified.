"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

const manifestoBlackImage = "/images/manifesto-genesis-black.webp";
const manifestoWhiteImage = "/images/manifesto-genesis-white.webp";

type AccessStatus = "idle" | "submitting" | "success" | "error";

export function BrandManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const [serifActive, setSerifActive] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<AccessStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setSerifActive(true));
      return () => window.cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSerifActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!section || !card || !glare) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
    const angleDelta = (now: number, initial: number) => ((now - initial + 540) % 360) - 180;

    let raf = 0;
    let lastTime = 0;
    let curX = 0;
    let curY = 0;
    let curScale = 1;
    let tgtX = 0;
    let tgtY = 0;
    let tgtScale = 1;
    let rect: DOMRect | null = null;
    let tiltActive = false;
    let neutral: { beta: number; gamma: number; angle: number } | null = null;
    let sectionInView = false;
    let orientationAttached = false;
    let permissionRequested = false;
    let touchStart: { x: number; y: number } | null = null;
    let unmounted = false;

    const applyTransform = () => {
      const rotY = curX * 10;
      const rotX = -curY * 8;
      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(${curScale.toFixed(4)}, ${curScale.toFixed(4)}, 1)`;
      const gx = 50 + curX * 38;
      const gy = 50 + curY * 38;
      const distance = Math.min(1, Math.hypot(curX, curY));
      const hoverBoost = curScale > 1.005 ? Math.max(0.35, distance * 0.78) : distance * 0.65;
      glare.style.opacity = hoverBoost.toFixed(3);
      glare.style.setProperty("--glare-x", `${gx.toFixed(1)}%`);
      glare.style.setProperty("--glare-y", `${gy.toFixed(1)}%`);
    };

    const tick = (now: number) => {
      raf = 0;
      if (unmounted || document.hidden) {
        lastTime = 0;
        return;
      }
      const dt = lastTime ? clamp((now - lastTime) / 1000, 0.008, 0.05) : 0.016;
      lastTime = now;
      const alpha = 1 - Math.exp(-10 * dt);
      curX += (tgtX - curX) * alpha;
      curY += (tgtY - curY) * alpha;
      curScale += (tgtScale - curScale) * alpha;
      const settled =
        Math.abs(tgtX - curX) < 0.001 &&
        Math.abs(tgtY - curY) < 0.001 &&
        Math.abs(tgtScale - curScale) < 0.001;
      if (settled) {
        curX = tgtX;
        curY = tgtY;
        curScale = tgtScale;
        lastTime = 0;
      }
      applyTransform();
      if (!settled) raf = requestAnimationFrame(tick);
    };

    const steer = (x: number, y: number, hoverScale = 1) => {
      tgtX = clamp(x, -1, 1);
      tgtY = clamp(y, -1, 1);
      tgtScale = hoverScale;
      if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") rect = card.getBoundingClientRect();
    };

    const onPointerDown = (e: PointerEvent) => {
      rect = card.getBoundingClientRect();
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        touchStart = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (tiltActive && e.pointerType !== "mouse") return;
      if (!rect) rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if ((e.pointerType === "touch" || e.pointerType === "pen") && touchStart) {
        const dx = (e.clientX - touchStart.x) / Math.max(40, rect.width * 0.42);
        const dy = (e.clientY - touchStart.y) / Math.max(40, rect.height * 0.48);
        steer(dx, dy, 1.02);
        return;
      }
      if (e.pointerType === "touch") return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      steer(nx, ny, 1.025);
    };

    const onPointerLeave = () => {
      rect = null;
      touchStart = null;
      if (!tiltActive) steer(0, 0, 1);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onPointerLeave();
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (!sectionInView || document.hidden) {
        neutral = null;
        return;
      }
      if (!Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
      const screenAngle =
        Number(
          window.screen?.orientation?.angle ??
            (window as Window & { orientation?: number }).orientation ??
            0,
        ) || 0;
      const beta = e.beta as number;
      const gamma = e.gamma as number;
      if (!neutral || neutral.angle !== screenAngle) {
        neutral = { beta, gamma, angle: screenAngle };
        return;
      }
      const pitch = angleDelta(beta, neutral.beta);
      const roll = angleDelta(gamma, neutral.gamma);
      const rad = (screenAngle * Math.PI) / 180;
      const x = roll * Math.cos(rad) + pitch * Math.sin(rad);
      const y = pitch * Math.cos(rad) - roll * Math.sin(rad);
      if (!tiltActive && Math.abs(x) < 0.8 && Math.abs(y) < 0.8) return;
      tiltActive = true;
      steer(x / 18, y / 18, 1.01);
    };

    const attachOrientation = () => {
      if (orientationAttached || unmounted) return;
      orientationAttached = true;
      window.addEventListener("deviceorientation", onOrientation, { passive: true });
    };

    if (typeof window.DeviceOrientationEvent !== "undefined") {
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof api.requestPermission !== "function") {
        attachOrientation();
      }
    }

    const requestGyroPermission = async () => {
      if (orientationAttached || permissionRequested || unmounted) return;
      if (typeof window.DeviceOrientationEvent === "undefined") return;
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof api.requestPermission !== "function") {
        attachOrientation();
        return;
      }
      permissionRequested = true;
      try {
        const result = await api.requestPermission();
        if (result === "granted" && !unmounted) attachOrientation();
      } catch {
        // Touch-drag fallback remains active
      }
    };

    const onGyroGesture = () => {
      void requestGyroPermission();
    };

    const onOrientationChange = () => {
      neutral = null;
      steer(0, 0, 1);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        lastTime = 0;
        neutral = null;
      }
    };

    const viewObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              sectionInView = entries.some((entry) => entry.isIntersecting);
              if (!sectionInView) {
                neutral = null;
                if (tiltActive) steer(0, 0, 1);
              }
            },
            { threshold: 0.05 },
          )
        : null;
    if (viewObserver) {
      viewObserver.observe(section);
    } else {
      sectionInView = true;
    }

    card.addEventListener("pointerenter", onPointerEnter, { passive: true });
    card.addEventListener("pointerdown", onPointerDown, { passive: true });
    card.addEventListener("pointermove", onPointerMove, { passive: true });
    card.addEventListener("pointerleave", onPointerLeave, { passive: true });
    card.addEventListener("pointercancel", onPointerLeave, { passive: true });
    card.addEventListener("pointerup", onPointerUp, { passive: true });
    section.addEventListener("touchend", onGyroGesture, { passive: true });
    section.addEventListener("click", onGyroGesture, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      unmounted = true;
      cancelAnimationFrame(raf);
      viewObserver?.disconnect();
      window.removeEventListener("deviceorientation", onOrientation);
      window.removeEventListener("orientationchange", onOrientationChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      card.removeEventListener("pointercancel", onPointerLeave);
      card.removeEventListener("pointerup", onPointerUp);
      section.removeEventListener("touchend", onGyroGesture);
      section.removeEventListener("click", onGyroGesture);
      card.style.transform = "";
      glare.style.opacity = "0";
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setErrorMsg("ENTER A VALID EMAIL ADDRESS");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    window.setTimeout(() => {
      setStatus("success");
    }, 220);
  }

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      aria-label="The Manifesto and Private Access"
      className="store-manifesto relative w-full overflow-hidden rounded-none border-y !border-[#e4e2dc] !bg-[#f6f5f2] !text-[#0a0a0a] transition-colors duration-300 dark:!border-[#161616] dark:!bg-[#080808] dark:!text-[#f5f5f5]"
    >
      <div
        id="membership"
        className="mx-auto grid w-full grid-cols-1 lg:grid-cols-[1.5fr_1fr]"
      >
        {/* LEFT COLUMN — THE MANIFESTO (60%) */}
        <div className="relative isolate flex flex-col justify-between overflow-hidden border-b !border-[#e4e2dc] px-6 py-10 sm:px-10 sm:py-14 lg:border-b-0 lg:border-r lg:px-14 lg:py-16 xl:px-20 dark:!border-[#1A1A1A]">
          {/* Subtle film grain texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04] mix-blend-overlay"
            style={{
              backgroundImage:
                "radial-gradient(rgba(128,128,128,0.55) 0.5px, transparent 0.5px)",
              backgroundSize: "3px 3px",
            }}
          />

          <div className="relative z-10 sm:max-w-[56%] lg:max-w-[55%]">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] !text-[#78716c] dark:!text-neutral-500">
              01 // THE MANIFESTO
            </p>

            <h2
              className={`${serifActive ? "font-[family-name:var(--font-editorial-serif)]" : "font-serif"} mt-4 text-[clamp(2.5rem,4.6vw,4.5rem)] font-medium leading-[0.94] tracking-[-0.02em] !text-[#0a0a0a] dark:!text-white sm:mt-6`}
            >
              Your fit speaks
              <br />
              before you do.
            </h2>

            <div aria-hidden="true" className="mb-4 mt-5 h-px w-full !bg-[#dedbd3] dark:!bg-[#1F1F1F] sm:my-8" />

            {/* Desktop horizontal spec strip (sm+) */}
            <p className="hidden font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] !text-[#57534e] dark:!text-neutral-400 sm:block">
              250 GSM HEAVYWEIGHT &nbsp;&mdash;&nbsp; ZERO LOGOS &nbsp;&mdash;&nbsp; SMALL-BATCH DROPS
            </p>

            <p className="hidden max-w-md text-[13px] leading-relaxed !text-[#57534e] dark:!text-neutral-400 sm:mt-6 sm:block">
              Engineered from dense compact cotton and French terry with zero loud branding — built for those who let silhouette, weight, and presence speak first.
            </p>

            <dl className="hidden grid-cols-3 gap-4 border-y !border-[#dedbd3] py-4 dark:!border-[#1F1F1F] sm:mt-8 sm:grid">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.22em] !text-[#78716c] dark:!text-neutral-500">
                  Weight
                </dt>
                <dd className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] !text-[#0a0a0a] dark:!text-neutral-200">
                  250–480 GSM
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.22em] !text-[#78716c] dark:!text-neutral-500">
                  Origin
                </dt>
                <dd className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] !text-[#0a0a0a] dark:!text-neutral-200">
                  Dhaka, BD
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.22em] !text-[#78716c] dark:!text-neutral-500">
                  Production
                </dt>
                <dd className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] !text-[#0a0a0a] dark:!text-neutral-200">
                  Small Batch
                </dd>
              </div>
            </dl>
          </div>

          {/* Mobile 2-column row: specs + statement on left, Genesis model on right; sm+: absolute right */}
          <div className="my-2 grid grid-cols-[1.1fr_0.9fr] items-center gap-3 sm:my-0 sm:block">
            <div className="sm:hidden">
              <ul className="space-y-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] !text-[#57534e] dark:!text-neutral-400">
                <li>250 GSM HEAVYWEIGHT</li>
                <li>ZERO LOGOS</li>
                <li>SMALL-BATCH DROPS</li>
              </ul>
              <p className="mt-4 text-[12px] leading-relaxed !text-[#57534e] dark:!text-neutral-400">
                Engineered from dense compact cotton and French terry with zero loud branding — built for those who let silhouette, weight, and presence speak first.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none relative h-[220px] w-full sm:absolute sm:inset-y-6 sm:right-4 sm:my-0 sm:h-auto sm:w-[40%] sm:-z-20 lg:inset-y-8 lg:right-6 lg:w-[41%]"
            >
              <img
                src={manifestoBlackImage}
                srcSet="/images/manifesto-genesis-black-280.webp 280w, /images/manifesto-genesis-black-380.webp 380w, /images/manifesto-genesis-black.webp 720w"
                sizes="(max-width: 639px) 158px, (max-width: 1024px) 36vw, 24vw"
                alt="Classified. Genesis black artwork"
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-contain object-right opacity-95 dark:hidden"
              />
              <img
                src={manifestoWhiteImage}
                srcSet="/images/manifesto-genesis-white-280.webp 280w, /images/manifesto-genesis-white-380.webp 380w, /images/manifesto-genesis-white.webp 720w"
                sizes="(max-width: 639px) 158px, (max-width: 1024px) 36vw, 24vw"
                alt="Classified. Genesis white artwork"
                loading="lazy"
                decoding="async"
                className="hidden h-full w-full object-contain object-right opacity-95 dark:block"
              />
            </div>
          </div>

          {/* Mobile-only 3-col spec index below the row */}
          <dl className="mt-4 grid grid-cols-3 gap-3 border-y !border-[#dedbd3] py-3.5 dark:!border-[#1F1F1F] sm:hidden">
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] !text-[#78716c] dark:!text-neutral-500">
                Weight
              </dt>
              <dd className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] !text-[#0a0a0a] dark:!text-neutral-200">
                250–480 GSM
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] !text-[#78716c] dark:!text-neutral-500">
                Origin
              </dt>
              <dd className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] !text-[#0a0a0a] dark:!text-neutral-200">
                Dhaka, BD
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] !text-[#78716c] dark:!text-neutral-500">
                Production
              </dt>
              <dd className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] !text-[#0a0a0a] dark:!text-neutral-200">
                Small Batch
              </dd>
            </div>
          </dl>

          <p className="relative z-10 mt-5 w-full text-center font-mono text-[10px] uppercase tracking-[0.3em] !text-[#78716c] dark:!text-neutral-500 sm:mt-12 sm:max-w-[56%] lg:mt-16 lg:max-w-[55%]">
            NOT FOR EVERYONE.
          </p>
        </div>

        {/* RIGHT COLUMN — THE INNER CIRCLE (40%) */}
        <div className="flex flex-col justify-between px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16 xl:px-16">
          <div>
            <p className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.25em] !text-[#57534e] dark:!text-neutral-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-none bg-[#14B8A6] shadow-[0_0_8px_#14B8A6]"
              />
              <span>PRIVATE ACCESS // LAUNCHPAD</span>
            </p>

            <h3 className="mt-4 text-2xl font-extrabold uppercase tracking-[-0.02em] !text-[#0a0a0a] dark:!text-white sm:text-[1.75rem]">
              BE FIRST. STAY DIFFERENT.
            </h3>

            {/* Matte-Brushed Metallic Membership Card Artifact (0px radius) */}
            <div
              ref={cardRef}
              aria-hidden="true"
              className="relative mt-6 flex aspect-[1.68/1] w-full flex-col justify-between overflow-hidden rounded-none border !border-[#153a30] bg-[linear-gradient(135deg,#0d1613_0%,#060908_48%,#0a231c_100%)] p-7 shadow-[0_18px_40px_rgba(3,40,30,0.24)] will-change-transform touch-pan-y dark:!border-[#c4e6db] dark:bg-[linear-gradient(135deg,#f8fcfa_0%,#ffffff_48%,#dff3ec_100%)] dark:shadow-[0_18px_40px_rgba(3,191,147,0.14)] sm:p-8"
            >
              {/* Faint hairline geometric grid */}
              <div
                className="pointer-events-none absolute inset-0 opacity-65 dark:hidden"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(3,191,147,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(3,191,147,0.065) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              <div
                className="pointer-events-none hidden absolute inset-0 opacity-75 dark:block"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(2,117,89,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,117,89,0.08) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              {/* Subtle emerald metallic sheen */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_24%,rgba(3,191,147,0.055)_47%,rgba(255,255,255,0.03)_53%,transparent_74%)] dark:bg-[linear-gradient(115deg,transparent_24%,rgba(3,191,147,0.09)_47%,rgba(255,255,255,0.45)_53%,transparent_74%)]" />
              {/* Dynamic pointer/gyroscope greenish light glare */}
              <div
                ref={glareRef}
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out"
              >
                <div
                  className="absolute inset-0 dark:hidden"
                  style={{
                    background:
                      "radial-gradient(ellipse 78% 72% at var(--glare-x, 50%) var(--glare-y, 50%), rgba(180,245,228,0.11) 0%, rgba(3,191,147,0.08) 28%, rgba(3,191,147,0.02) 52%, transparent 76%)",
                  }}
                />
                <div
                  className="hidden absolute inset-0 dark:block"
                  style={{
                    background:
                      "radial-gradient(ellipse 78% 72% at var(--glare-x, 50%) var(--glare-y, 50%), rgba(3,168,128,0.14) 0%, rgba(2,125,96,0.07) 30%, rgba(3,191,147,0.02) 54%, transparent 78%)",
                  }}
                />
              </div>

              <div className="relative z-10 flex flex-col items-start">
                <span
                  className={`${serifActive ? "font-[family-name:var(--font-editorial-serif)]" : "font-serif"} text-3xl font-semibold leading-none tracking-[-0.02em] !text-white dark:!text-[#0a0a0a] sm:text-4xl`}
                >
                  Classified.
                </span>
                <span className="mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.24em] !text-neutral-200 dark:!text-zinc-700 sm:text-[10px]">
                  ACCESS CARD
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.18em] !text-white dark:!text-zinc-900 sm:text-[10px] sm:tracking-[0.24em]">
                    PRIVATE ACCESS
                  </span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] !text-neutral-300 dark:!text-zinc-700 sm:text-[10px] sm:tracking-[0.22em]">
                    KEY NO. 001 / 200
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                  <span className="whitespace-nowrap font-mono text-[8px] font-medium uppercase tracking-[0.12em] !text-neutral-100 dark:!text-zinc-800 sm:text-[9.5px] sm:tracking-[0.2em]">
                    NOT FOR EVERYONE.
                  </span>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-none bg-[#14B8A6]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 sm:mt-10">
            {/* Boxless single bottom-border hairline form */}
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="membership-email" className="sr-only">
                Enter your email address
              </label>
              <div className="flex items-baseline justify-between gap-3 rounded-none border-b !border-[#06392f] pb-2.5 transition-colors focus-within:!border-[#06392f] dark:!border-[#0b6b57] dark:focus-within:!border-[#03bf93]">
                <input
                  id="membership-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") {
                      setStatus("idle");
                      setErrorMsg("");
                    }
                  }}
                  placeholder="ENTER YOUR EMAIL ADDRESS"
                  aria-invalid={status === "error"}
                  className="min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 text-xs uppercase tracking-widest !text-[#0a0a0a] placeholder:text-[#78716c] focus:outline-none dark:!text-white dark:placeholder:text-neutral-600"
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="shrink-0 cursor-pointer rounded-none bg-transparent p-0 text-xs font-medium uppercase tracking-widest !text-[#0a0a0a] transition-colors hover:!text-[#03bf93] disabled:cursor-not-allowed disabled:opacity-50 dark:!text-white dark:hover:!text-teal-400"
                >
                  {status === "submitting"
                    ? "SENDING..."
                    : status === "success"
                      ? "REQUESTED ✓"
                      : "REQUEST ACCESS →"}
                </button>
              </div>
            </form>

            {status === "error" && errorMsg ? (
              <p role="alert" className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] !text-red-600 dark:!text-red-400">
                {errorMsg}
              </p>
            ) : status === "success" ? (
              <p aria-live="polite" className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] !text-[#03bf93] dark:!text-teal-400">
                ACCESS REQUEST LOGGED.
              </p>
            ) : null}

            <div className="mt-6 flex flex-nowrap items-center justify-between gap-x-2 sm:flex-wrap sm:justify-start sm:gap-x-6 sm:gap-y-2">
              <Link
                href="/login/"
                className="whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.06em] !text-[#57534e] transition-colors hover:!text-[#0a0a0a] dark:!text-neutral-400 dark:hover:!text-white sm:text-[10px] sm:tracking-[0.18em]"
              >
                ALREADY A MEMBER? SIGN IN →
              </Link>
              <Link
                href="/membership/"
                className="whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.06em] !text-[#57534e] transition-colors hover:!text-[#03bf93] dark:!text-neutral-400 dark:hover:!text-teal-400 sm:text-[10px] sm:tracking-[0.18em]"
              >
                WHATSAPP DROP ALERTS →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
