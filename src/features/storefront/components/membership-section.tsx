"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { StoreIcon } from "./store-icon";

type SignupStatus = "idle" | "submitting" | "success" | "error";

export function MembershipSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SignupStatus>("idle");
  const [feedback, setFeedback] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setFeedback("");

    window.setTimeout(() => {
      setStatus("success");
      setFeedback("You're on the preview list — live drop alerts are not yet connected.");
    }, 220);
  }

  return (
    <section
      id="membership"
      aria-labelledby="membership-heading"
      className="border-t border-[#e4e2dc] !bg-[#f6f5f2] !text-[#0a0a0a] dark:border-[#1f1f1f] dark:!bg-[#0e0e0e] dark:!text-[#f5f5f5]"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16 lg:px-12 lg:py-16">
        <div className="max-w-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] !text-[#03bf93]">
            Exclusive Access
          </p>
          <h2
            id="membership-heading"
            className="mt-3 text-[clamp(1.75rem,3.6vw,2.85rem)] font-black uppercase leading-[1.02] tracking-[-0.025em] !text-[#0a0a0a] dark:!text-[#f5f5f5]"
          >
            Be First. Stay Different.
          </h2>
          <p className="mt-3.5 max-w-md text-sm leading-relaxed !text-[#57534e] dark:!text-[#a1a1aa] sm:text-base">
            Get early access to drops, limited editions and exclusive releases.
          </p>
        </div>

        <div className="mt-8 w-full lg:mt-0">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <label htmlFor="membership-email" className="sr-only">
              Email address
            </label>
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
                  setFeedback("");
                }
              }}
              placeholder="Enter your email"
              aria-invalid={status === "error"}
              className="min-h-12 min-w-0 flex-1 border-b border-[#c7c4bc] bg-transparent px-1 text-sm !text-[#0a0a0a] placeholder:text-[#78716c] transition-colors focus:border-[#03bf93] focus:outline-none dark:border-[#333333] dark:!text-[#f5f5f5] dark:placeholder:text-[#737373] dark:focus:border-[#03bf93]"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 bg-[#0a0a0a] px-6 text-[11px] font-bold uppercase tracking-[0.18em] !text-[#f5f5f5] transition-colors hover:bg-[#03bf93] hover:!text-[#051410] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#f5f5f5] dark:!text-[#0a0a0a] dark:hover:bg-[#03bf93] dark:hover:!text-[#051410]"
            >
              <span>{status === "submitting" ? "Joining..." : "Join The List"}</span>
              <StoreIcon name="arrow-right" size={15} />
            </button>
          </form>

          <p
            aria-live="polite"
            className={`mt-3 min-h-4 text-[11px] tracking-[0.02em] ${
              status === "error"
                ? "!text-red-600 dark:!text-red-400"
                : status === "success"
                  ? "!text-[#03bf93]"
                  : "!text-[#78716c] dark:!text-[#737373]"
            }`}
          >
            {feedback || "Preview mode — email addresses are not stored or transmitted."}
          </p>

          <Link
            href="/login/"
            className="mt-4 inline-flex min-h-10 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] !text-[#57534e] transition-colors hover:!text-[#03bf93] dark:!text-[#a1a1aa] dark:hover:!text-[#03bf93]"
          >
            <span>Already a member? Sign in</span>
            <StoreIcon name="arrow-right" size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
