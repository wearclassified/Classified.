"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import { StoreIcon } from "@/features/storefront/components/store-icon";

const PRIVILEGES = [
  {
    tag: "01 / Priority",
    title: "15-Min Early Access",
    body: "Private passcodes dispatched via SMS and email prior to general public release to secure your size.",
  },
  {
    tag: "02 / Archive",
    title: "Deadstock & Vault",
    body: "Access unreleased studio colorway samples, overstock prototypes, and retired archival graphics.",
  },
  {
    tag: "03 / Artwork",
    title: "Collector Art Cards",
    body: "Every member unboxing includes an individually numbered 100×150mm heavy cardstock collector's art print.",
  },
  {
    tag: "04 / Concierge",
    title: "Dedicated Concierge",
    body: "Direct line to our studio for bespoke size consulting, doorstep swaps, and private showroom visits.",
  },
] as const;

export default function MembershipRoute() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    if (email) setJoined(true);
  }

  return (
    <StorefrontPageShell>
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
        <Link
          href="/shop/"
          className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
        >
          <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
            ←
          </span>
          <span>Back to Shop</span>
        </Link>

        {/* Hero Banner (intentionally obsidian editorial block with light/dark parity) */}
        <div className="relative mt-6 overflow-hidden rounded-2xl border border-black/15 !bg-[#111111] px-6 py-12 !text-white sm:mt-8 sm:px-12 sm:py-16 lg:py-20 dark:border-white/15">
          <div className="relative z-10 max-w-2xl">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] !text-[#03bf93]">
              The Private Allocation
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.6rem,6.4vw,4.75rem)] font-medium leading-[0.92] tracking-[-0.03em] !text-white">
              Classified.
              <br />
              Inner Circle.
            </h1>
            <p className="mt-5 max-w-xl font-sans text-[14px] leading-relaxed !text-white/75 sm:text-[15.5px] sm:leading-7">
              We produce strictly numbered drop runs. Once an archive release sells out, it will
              never be reprinted. Membership guarantees priority drop access, private collection
              previews, and collector unboxing allocation.
            </p>

            {/* Signup Form */}
            <div className="mt-8 max-w-md">
              {joined ? (
                <div className="rounded-xl border border-[#03bf93]/45 bg-[#03bf93]/12 p-5">
                  <div className="flex items-center gap-2.5 !text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full !bg-[#03bf93] !text-black">
                      <StoreIcon name="check" size={14} />
                    </span>
                    <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] !text-white">
                      Welcome to the Inner Circle
                    </p>
                  </div>
                  <p className="mt-2.5 font-sans text-[12.5px] leading-relaxed !text-white/75">
                    Your preview registration was recorded locally for{" "}
                    <span className="font-medium !text-white">{email}</span>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleJoin} className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="membership-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your personal email"
                    className="min-h-12 flex-1 !rounded-xl border border-white/20 !bg-white/10 px-4 font-sans text-[13px] !text-white placeholder:!text-white/50 outline-none transition-colors focus:border-[#03bf93]"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl !bg-white px-5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] !text-black transition-colors hover:!bg-zinc-200"
                  >
                    <span>Request Access</span>
                    <StoreIcon name="arrow-right" size={15} />
                  </button>
                </form>
              )}
              <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.16em] !text-white/50">
                Guaranteed allocation · Zero spam · Preview signup
              </p>
            </div>
          </div>

          {/* Background graphic watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-10 select-none opacity-[0.06] sm:-right-12 sm:opacity-[0.09]"
          >
            <span className="font-serif text-[260px] font-bold leading-none !text-white">C.</span>
          </div>
        </div>

        {/* Member Privileges */}
        <div className="mt-14 border-t border-[#DEDCD5] pt-10 sm:pt-12 dark:border-white/12">
          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
            Inner Circle Privileges
          </p>
          <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
            Reserved exclusively for members.
          </h2>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRIVILEGES.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]"
              >
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                  {item.tag}
                </span>
                <h3 className="mt-3 font-serif text-[1.35rem] font-semibold leading-tight text-zinc-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Member Packaging Showcase */}
        <div className="mt-14 border-t border-[#DEDCD5] pt-10 sm:pt-12 dark:border-white/12">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
                Collector Presentation
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
                The member unboxing.
              </h2>
              <p className="mt-4 max-w-lg font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
                Each piece ordered by an Inner Circle member is hand-packed in our magnetic rigid
                presentation box with custom seal tissue and an edition certificate signed by the
                Dhaka studio atelier.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Magnetic Rigid Box", "Archival Tissue Wrap", "Numbered Art Print"].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="rounded-lg border border-[#027559]/35 px-3 py-1.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#027559] dark:border-[#03bf93]/35 dark:text-[#03bf93]"
                    >
                      {badge}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { src: "/images/packaging-box.webp", alt: "Classified Member Box" },
                { src: "/images/packaging-tags.webp", alt: "Classified Member Tags" },
              ].map((img) => (
                <div
                  key={img.src}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-200 dark:border-white/12 dark:bg-zinc-900"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 1023px) 46vw, 24vw"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sign In CTA */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#DEDCD5] pt-8 sm:flex-row sm:items-center dark:border-white/12">
          <div>
            <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Already registered?
            </h2>
            <p className="mt-1.5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
              Sign in to access your saved pieces and member profile.
            </p>
          </div>
          <Link
            href="/login/"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl !bg-black px-5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            <span>Sign In to Account</span>
            <StoreIcon name="arrow-right" size={15} />
          </Link>
        </div>
      </div>
    </StorefrontPageShell>
  );
}
