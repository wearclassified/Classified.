"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";

const manifestoBlackImage = "/images/manifesto-genesis-black.webp";
const manifestoWhiteImage = "/images/manifesto-genesis-white.webp";

type AccessStatus = "idle" | "submitting" | "success" | "error";

export function BrandManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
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

          <p className="relative z-10 mt-5 font-mono text-[10px] uppercase tracking-[0.3em] !text-[#78716c] dark:!text-neutral-500 sm:mt-12 sm:max-w-[56%] lg:mt-16">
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
              aria-hidden="true"
              className="relative mt-6 flex aspect-[1.68/1] w-full flex-col justify-between overflow-hidden rounded-none border !border-[#242424] bg-[linear-gradient(135deg,#161616_0%,#0b0b0b_52%,#191919_100%)] p-7 dark:!border-zinc-200 dark:bg-[linear-gradient(135deg,#ffffff_0%,#f4f4f5_52%,#ffffff_100%)] sm:p-8"
            >
              {/* Faint hairline geometric grid */}
              <div
                className="pointer-events-none absolute inset-0 opacity-60 dark:hidden"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              <div
                className="pointer-events-none hidden absolute inset-0 opacity-70 dark:block"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.045) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              {/* Subtle metallic sheen */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_24%,rgba(255,255,255,0.065)_48%,transparent_72%)] dark:bg-[linear-gradient(115deg,transparent_24%,rgba(255,255,255,0.6)_48%,transparent_72%)]" />

              <span
                className={`${serifActive ? "font-[family-name:var(--font-editorial-serif)]" : "font-serif"} relative z-10 text-2xl font-semibold tracking-[-0.02em] !text-neutral-300 dark:!text-[#0a0a0a]`}
              >
                Classified.
              </span>

              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] !text-neutral-500 dark:!text-zinc-500">
                  KEY NO. 001 / 200
                </span>
                <span className="h-1.5 w-1.5 rounded-none bg-[#14B8A6]/80" />
              </div>
            </div>
          </div>

          <div className="mt-7 sm:mt-10">
            {/* Boxless single bottom-border hairline form */}
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="membership-email" className="sr-only">
                Enter your email address
              </label>
              <div className="flex items-baseline justify-between gap-3 rounded-none border-b !border-[#c7c4bc] pb-2.5 transition-colors focus-within:!border-[#0a0a0a] dark:!border-neutral-700 dark:focus-within:!border-white">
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

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="/login/"
                className="font-mono text-[10px] uppercase tracking-[0.18em] !text-[#57534e] transition-colors hover:!text-[#0a0a0a] dark:!text-neutral-400 dark:hover:!text-white"
              >
                ALREADY A MEMBER? SIGN IN →
              </Link>
              <Link
                href="/membership/"
                className="font-mono text-[10px] uppercase tracking-[0.18em] !text-[#57534e] transition-colors hover:!text-[#03bf93] dark:!text-neutral-400 dark:hover:!text-teal-400"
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
