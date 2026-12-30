"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { getIsLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "./login-form";

const subscribeNever = () => () => {};

type PrivateAuthGateProps = {
  children: ReactNode;
  sectionLabel?: string;
  description?: string;
  standalone?: boolean;
};

export function PrivateAuthGate({
  children,
  sectionLabel,
  description,
  standalone = false,
}: PrivateAuthGateProps) {
  const isHydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getIsLoggedIn,
    () => false,
  );

  if (!isHydrated) {
    return (
      <div
        aria-busy="true"
        className={
          standalone
            ? "min-h-dvh w-full bg-[#0a0a0a]"
            : "min-h-[calc(100dvh-72px)] w-full bg-[#ffffff] dark:bg-[#080808]"
        }
      />
    );
  }

  if (!isLoggedIn) {
    return (
      <div
        className={
          standalone
            ? "flex min-h-dvh w-full flex-col items-center justify-center bg-[#ffffff] px-5 py-10 text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5] sm:px-8 sm:py-14"
            : "flex min-h-[calc(100dvh-72px)] w-full items-center justify-center bg-[#ffffff] px-5 py-10 text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5] sm:px-8 sm:py-14"
        }
      >
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          {standalone ? (
            <Link
              href="/"
              aria-label="Back to Classified home"
              className="mb-1 inline-flex items-center transition-opacity hover:opacity-75"
            >
              <BrandLogo
                showMark={false}
                className="text-[1.75rem] tracking-tight text-zinc-950 dark:text-white"
              />
            </Link>
          ) : null}

          {sectionLabel || description ? (
            <div className="w-full text-center">
              {sectionLabel ? (
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                  Sign in required · {sectionLabel}
                </p>
              ) : null}
              {description ? (
                <p className="mt-1 font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                  {description}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="w-full">
            <LoginForm
              onLoginSuccess={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
