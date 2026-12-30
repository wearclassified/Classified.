"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { PrivateAuthGate } from "@/features/auth/components/private-auth-gate";
import {
  CATALOG_NOTIFICATIONS,
  EMPTY_NOTIFICATIONS_STATE,
  dismissNotification,
  markAllNotificationsRead,
  markNotificationRead,
  readNotificationsSnapshot,
  restoreNotifications,
  subscribeNotifications,
  type CatalogNotification,
} from "../notifications-store";
import { StoreIcon } from "./store-icon";

export function NotificationsPage() {
  return (
    <PrivateAuthGate
      sectionLabel="Notifications"
      description="Sign in to view your drop and shop notifications."
    >
      <NotificationsPageContent />
    </PrivateAuthGate>
  );
}

function NotificationsPageContent() {
  const [filter, setFilter] = useState<"all" | "shop" | "drops" | "unread">("all");
  const notifState = useSyncExternalStore(
    subscribeNotifications,
    readNotificationsSnapshot,
    () => EMPTY_NOTIFICATIONS_STATE,
  );

  const activeItems = CATALOG_NOTIFICATIONS.filter(
    (item) => !notifState.dismissedIds.includes(item.id),
  );
  const unreadItems = activeItems.filter((item) => !notifState.readIds.includes(item.id));
  const shopUnreadCount = activeItems.filter(
    (item) => item.section === "shop" && !notifState.readIds.includes(item.id),
  ).length;
  const visibleItems =
    filter === "unread"
      ? unreadItems
      : filter === "shop"
        ? activeItems.filter((item) => item.section === "shop")
        : filter === "drops"
          ? activeItems.filter((item) => item.section === "drops")
          : activeItems;

  const nowLiveItems = visibleItems.filter((item) => item.group === "now_live");
  const upcomingItems = visibleItems.filter((item) => item.group === "upcoming");
  const shopItems = visibleItems.filter((item) => item.group === "shop");

  const sections: {
    key: string;
    title: string;
    items: CatalogNotification[];
    actionHref?: string;
    actionLabel?: string;
  }[] = [
    { key: "now_live", title: "Now Live", items: nowLiveItems },
    { key: "upcoming", title: "Upcoming", items: upcomingItems },
    {
      key: "shop",
      title: "Shop",
      items: shopItems,
      actionHref: "/shop/",
      actionLabel: "Browse store",
    },
  ].filter((section) => section.items.length > 0);

  return (
    <div className="min-h-[75vh] w-full bg-[#ffffff] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]">
      <div className="mx-auto w-full max-w-[600px] px-4 pb-20 pt-5 sm:px-6 sm:pt-8 lg:pb-24">
        {/* Minimal Instagram-style Header */}
        <div className="flex items-center justify-between gap-3 pb-4">
          <h1 className="font-sans text-[1.45rem] font-bold tracking-[-0.02em] text-zinc-950 dark:text-white">
            Notifications
          </h1>
          <div className="flex items-center gap-3">
            {unreadItems.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  markAllNotificationsRead(activeItems.map((item) => item.id))
                }
                className="cursor-pointer font-sans text-[12.5px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
              >
                Mark all read
              </button>
            ) : null}
            {notifState.dismissedIds.length > 0 ? (
              <button
                type="button"
                onClick={restoreNotifications}
                className="cursor-pointer font-sans text-[12.5px] font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
              >
                Restore
              </button>
            ) : null}
          </div>
        </div>

        {/* Compact Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DEDCD5] pb-3.5 dark:border-white/10">
          {(
            [
              { id: "all", label: "All" },
              {
                id: "shop",
                label: shopUnreadCount > 0 ? `Shop (${shopUnreadCount})` : "Shop",
              },
              { id: "drops", label: "Drops" },
              {
                id: "unread",
                label: unreadItems.length > 0 ? `Unread (${unreadItems.length})` : "Unread",
              },
            ] as const
          ).map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(pill.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 font-sans text-[12.5px] font-semibold transition-colors ${
                  active
                    ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-white/[0.08] dark:text-neutral-300 dark:hover:bg-white/[0.14]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Grouped Activity Feed */}
        {sections.length === 0 ? (
          <div className="px-4 py-20 text-center">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-zinc-950/15 text-zinc-950 dark:border-white/20 dark:text-white">
              <StoreIcon name="bell" size={22} />
            </span>
            <h2 className="mt-4 font-sans text-[1.05rem] font-semibold text-zinc-950 dark:text-white">
              {filter === "unread"
                ? "No unread notifications"
                : filter === "shop"
                  ? "No shop updates"
                  : filter === "drops"
                    ? "No drop updates"
                    : "You're all caught up"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-xs font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
              {filter === "unread"
                ? "New Launchpad drop and Shop updates will appear here."
                : filter === "shop"
                  ? "Restore dismissed shop alerts anytime or browse the store."
                  : "Restore dismissed updates anytime or browse the store."}
            </p>
            {notifState.dismissedIds.length > 0 && filter !== "unread" ? (
              <button
                type="button"
                onClick={restoreNotifications}
                className="mt-5 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg !bg-black px-5 font-sans text-[12.5px] font-semibold !text-white dark:!bg-white dark:!text-black"
              >
                Restore notifications
              </button>
            ) : (
              <Link
                href="/shop/"
                className="mt-5 inline-flex h-9 items-center justify-center rounded-lg !bg-black px-5 font-sans text-[12.5px] font-semibold !text-white dark:!bg-white dark:!text-black"
              >
                Browse store
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#DEDCD5] dark:divide-white/10">
            {sections.map((section) => (
              <section key={section.key} className="py-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h2 className="font-sans text-[14px] font-bold text-zinc-950 dark:text-white">
                    {section.title}
                  </h2>
                  {section.actionHref && section.actionLabel ? (
                    <Link
                      href={section.actionHref}
                      className="font-sans text-[12px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
                    >
                      {section.actionLabel}
                    </Link>
                  ) : null}
                </div>
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const isUnread = !notifState.readIds.includes(item.id);
                    return (
                      <li
                        key={item.id}
                        className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                      >
                        <Link
                          href={item.href}
                          onClick={() => markNotificationRead(item.id)}
                          className="flex min-w-0 flex-1 items-center gap-3"
                        >
                          {/* Circular Brand Avatar */}
                          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                            <span
                              className={`flex h-full w-full items-center justify-center rounded-full border !bg-black font-serif text-[14px] italic leading-none !text-white dark:!bg-[#141414] ${
                                isUnread
                                  ? "border-[#027559] dark:border-[#03bf93]"
                                  : "border-[#DEDCD5] dark:border-white/15"
                              }`}
                            >
                              {item.avatarLabel}
                            </span>
                            {isUnread ? (
                              <span
                                aria-hidden="true"
                                className="absolute -left-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#027559] ring-2 ring-white dark:bg-[#03bf93] dark:ring-[#080808]"
                              />
                            ) : null}
                          </span>

                          {/* Inline IG Activity Copy */}
                          <p className="min-w-0 flex-1 font-sans text-[13.5px] leading-[1.35] text-zinc-800 dark:text-neutral-200">
                            <span className="font-semibold text-zinc-950 dark:text-white">
                              {item.actor}
                            </span>{" "}
                            <span>{item.message}</span>{" "}
                            <span className="whitespace-nowrap font-mono text-[10.5px] text-zinc-400 dark:text-neutral-500">
                              {item.meta}
                            </span>
                          </p>

                          {/* Square Right Thumbnail */}
                          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                            <Image
                              src={item.image}
                              alt={item.imageAlt}
                              fill
                              unoptimized
                              sizes="44px"
                              className="object-cover object-top"
                            />
                          </span>
                        </Link>

                        <button
                          type="button"
                          aria-label={`Dismiss notification for ${item.meta}`}
                          onClick={() => dismissNotification(item.id)}
                          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <StoreIcon name="close" size={13} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        <p className="mt-8 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-400 dark:text-neutral-500">
          Preview drop &amp; shop updates · No push or order backend connected
        </p>
      </div>
    </div>
  );
}
