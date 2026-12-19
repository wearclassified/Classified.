"use client";

import { useState, type FormEvent } from "react";
import { Cormorant_Garamond } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

const editorialSerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  preload: false,
});

const manifestoBlackImage = "/images/manifesto-genesis-black.webp";
const manifestoWhiteImage = "/images/manifesto-genesis-white.webp";

type AccessStatus = "idle" | "submitting" | "success" | "error";

export function BrandManifesto() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<AccessStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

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
      id="manifesto"
      aria-label="The Manifesto and Private Access"
      className="store-manifesto relative w-full overflow-hidden rounded-none border-y !border-[#e4e2dc] !bg-[#f6f5f2] !text-[#0a0a0a] transition-colors duration-300 dark:!border-[#161616] dark:!bg-[#080808] dark:!text-[#f5f5f5]"
    >
      <div
        id="membership"
        className="mx-auto grid w-full grid-cols-1 lg:grid-cols-[1.5fr_1fr]"
      >
        {/* LEFT COLUMN — THE MANIFESTO (60%) */}
        <div className="relative isolate flex flex-col justify-between overflow-hidden border-b !border-[#e4e2dc] px-6 py-24 sm:px-10 lg:border-b-0 lg:border-r lg:px-14 lg:py-32 xl:px-20 dark:!border-[#1A1A1A]">
          {/* Right-edge transparent Genesis artwork (Black in Light mode, White in Dark mode) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-4 right-2 -z-20 w-[46%] sm:inset-y-6 sm:right-6 sm:w-[42%] lg:inset-y-8 lg:right-10 lg:w-[40%]"
          >
            <Image
              src={manifestoBlackImage}
              alt="Classified. Genesis black artwork"
              fill
              loading="lazy"
              decoding="async"
              unoptimized
              sizes="(max-width: 1024px) 46vw, 24vw"
              className="object-contain object-right opacity-25 transition-opacity duration-300 dark:opacity-0 sm:opacity-75 lg:opacity-95"
            />
            <Image
              src={manifestoWhiteImage}
              alt="Classified. Genesis white artwork"
              fill
              loading="lazy"
              decoding="async"
              unoptimized
              sizes="(max-width: 1024px) 46vw, 24vw"
              className="object-contain object-right opacity-0 transition-opacity duration-300 dark:opacity-25 dark:sm:opacity-75 dark:lg:opacity-95"
            />
          </div>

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

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] !text-[#78716c] dark:!text-neutral-500">
              01 // THE MANIFESTO
            </p>

            <h2
              className={`${editorialSerif.className} mt-8 max-w-2xl text-[clamp(2.65rem,5.4vw,4.85rem)] font-medium leading-[0.94] tracking-[-0.02em] !text-[#0a0a0a] dark:!text-white`}
            >
              Your fit speaks
              <br />
              before you do.
            </h2>

            <div aria-hidden="true" className="my-8 h-px w-full max-w-lg !bg-[#dedbd3] dark:!bg-[#1F1F1F] sm:my-10" />

            <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] !text-[#57534e] dark:!text-neutral-400">
              250 GSM HEAVYWEIGHT &nbsp;&mdash;&nbsp; ZERO LOGOS &nbsp;&mdash;&nbsp; SMALL-BATCH DROPS
            </p>
          </div>

          <p className="mt-16 font-mono text-[10px] uppercase tracking-[0.3em] !text-[#78716c] dark:!text-neutral-500 lg:mt-24">
            NOT FOR EVERYONE.
          </p>
        </div>

        {/* RIGHT COLUMN — THE INNER CIRCLE (40%) */}
        <div className="flex flex-col justify-between px-6 py-24 sm:px-10 lg:px-12 lg:py-32 xl:px-16">
          <div>
            <p className="inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.25em] !text-[#57534e] dark:!text-neutral-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-none bg-[#14B8A6] shadow-[0_0_8px_#14B8A6]"
              />
              <span>PRIVATE ACCESS // LAUNCHPAD</span>
            </p>

            <h3 className="mt-5 text-2xl font-extrabold uppercase tracking-[-0.02em] !text-[#0a0a0a] dark:!text-white sm:text-[1.75rem]">
              BE FIRST. STAY DIFFERENT.
            </h3>

            {/* Matte-Brushed Metallic Membership Card Artifact (0px radius) */}
            <div
              aria-hidden="true"
              className="relative mt-8 flex aspect-[1.68/1] w-full max-w-[380px] flex-col justify-between overflow-hidden rounded-none border !border-[#242424] bg-[linear-gradient(135deg,#161616_0%,#0b0b0b_52%,#191919_100%)] p-6"
            >
              {/* Faint hairline geometric grid */}
              <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              {/* Subtle metallic sheen */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_24%,rgba(255,255,255,0.065)_48%,transparent_72%)]" />

              <span
                className={`${editorialSerif.className} relative z-10 text-xl font-semibold tracking-[-0.02em] !text-neutral-300`}
              >
                Classified.
              </span>

              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] !text-neutral-500">
                  KEY NO. 001 / 200
                </span>
                <span className="h-1.5 w-1.5 rounded-none bg-[#14B8A6]/80" />
              </div>
            </div>
          </div>

          <div className="mt-12">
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
