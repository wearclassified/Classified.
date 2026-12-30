"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  EMPTY_INBOX_STORE,
  INBOX_THREADS,
  readInboxSnapshot,
  subscribeInbox,
} from "../inbox-store";
import {
  CATALOG_NOTIFICATIONS,
  EMPTY_NOTIFICATIONS_STATE,
  markAllNotificationsRead,
  markNotificationRead,
  readNotificationsSnapshot,
  subscribeNotifications,
  type CatalogNotification,
} from "../notifications-store";
import { StoreIcon } from "./store-icon";

export function ExpandViewIcon({
  expanded = false,
  size = 17,
}: {
  expanded?: boolean;
  size?: number;
}) {
  return expanded ? (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" y1="10" x2="21" y2="3" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
  );
}

export function FacebookMessengerIcon({
  active = false,
  size = 20,
}: {
  active?: boolean;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? "0" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2.5C6.48 2.5 2 6.62 2 11.7c0 2.9 1.45 5.48 3.72 7.17V22l3.36-1.85c.93.26 1.91.4 2.92.4 5.52 0 10-4.12 10-9.2S17.52 2.5 12 2.5Z" />
      <path
        d="m8 13.6 3.05-3.25 2.05 2.15L16.1 9.4l-3.05 3.25-2.05-2.15L8 13.6Z"
        fill={active ? "var(--fb-icon-cutout, #ffffff)" : "currentColor"}
        stroke="none"
      />
    </svg>
  );
}

export function FacebookBellIcon({
  active = false,
  size = 20,
}: {
  active?: boolean;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? "1.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 9A6 6 0 0 0 6 9c0 6.2-2.6 8.4-2.6 8.4h17.2S18 15.2 18 9Z" />
      <path d="M10.2 20.4a2 2 0 0 0 3.6 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function DesktopInboxPopover({
  isLoggedIn,
  onClose,
  onOpenLogin,
}: {
  isLoggedIn: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}) {
  const store = useSyncExternalStore(subscribeInbox, readInboxSnapshot, () => EMPTY_INBOX_STORE);
  const [tab, setTab] = useState<"primary" | "shop" | "unread">("primary");
  const [query, setQuery] = useState("");

  const unreadCount = useMemo(
    () => INBOX_THREADS.filter((t) => !store.readThreads.includes(t.id)).length,
    [store.readThreads],
  );
  const shopUnreadCount = useMemo(
    () =>
      INBOX_THREADS.filter((t) => t.section === "shop" && !store.readThreads.includes(t.id))
        .length,
    [store.readThreads],
  );

  const visibleThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...INBOX_THREADS]
      .filter((thread) => {
        if (tab === "primary" && thread.section !== "general") return false;
        if (tab === "shop" && thread.section !== "shop") return false;
        if (tab === "unread" && store.readThreads.includes(thread.id)) return false;
        if (!q) return true;
        return (
          thread.name.toLowerCase().includes(q) ||
          thread.handle.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aPin = store.pinnedThreads.includes(a.id) ? 1 : 0;
        const bPin = store.pinnedThreads.includes(b.id) ? 1 : 0;
        return bPin - aPin;
      });
  }, [query, store.pinnedThreads, store.readThreads, tab]);

  return (
    <div
      role="dialog"
      aria-label="Inbox menu"
      className="flex max-h-[min(78dvh,560px)] w-[360px] flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white text-zinc-950 shadow-[0_24px_60px_rgba(0,0,0,0.28)] dark:border-white/15 dark:bg-[#141414] dark:text-[#f5f5f5] dark:shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-3.5">
        <h2 className="font-sans text-[1.25rem] font-bold tracking-[-0.02em] !text-zinc-950 dark:!text-white">
          Inbox
        </h2>
        <div className="flex items-center gap-1">
          <Link
            href="/inbox/"
            onClick={onClose}
            aria-label="Open inbox in full view"
            title="Open in full view"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ExpandViewIcon size={16} />
          </Link>
        </div>
      </div>

      {!isLoggedIn ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-900 dark:bg-white/[0.08] dark:text-white">
            <FacebookMessengerIcon size={22} />
          </span>
          <p className="mt-3.5 font-sans text-[14.5px] font-semibold text-zinc-950 dark:text-white">
            Sign in to access your Inbox
          </p>
          <p className="mt-1 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
            View Studio, Drop Concierge, and Shop threads once signed in.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
            className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg !bg-black px-5 font-sans text-[13px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            Sign in
          </button>
          <Link
            href="/inbox/"
            onClick={onClose}
            className="mt-3 font-sans text-[12px] font-medium text-[#027559] hover:underline dark:text-[#03bf93]"
          >
            Open in full view
          </Link>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="shrink-0 px-4 pb-2.5">
            <div className="relative">
              <StoreIcon
                name="search"
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-neutral-500"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Inbox"
                aria-label="Search inbox threads"
                className="h-9 w-full rounded-full bg-zinc-100 pl-9 pr-3 font-sans text-[13px] text-zinc-950 outline-none placeholder:text-zinc-500 focus:ring-1 focus:ring-[#027559] dark:bg-white/[0.08] dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-[#03bf93]"
              />
            </div>
          </div>

          {/* Section Pills */}
          <div className="flex shrink-0 items-center gap-1.5 px-4 pb-2.5">
            {(
              [
                { id: "primary", label: "Messages" },
                { id: "shop", label: shopUnreadCount > 0 ? `Shop (${shopUnreadCount})` : "Shop" },
                { id: "unread", label: unreadCount > 0 ? `Unread (${unreadCount})` : "Unread" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(item.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-sans text-[12px] font-semibold transition-colors ${
                    active
                      ? "bg-[#027559]/12 text-[#027559] dark:bg-[#03bf93]/18 dark:text-[#03bf93]"
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Thread Rows */}
          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {visibleThreads.length === 0 ? (
              <p className="px-4 py-10 text-center font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                {tab === "unread" ? "No unread messages." : "No matching conversations."}
              </p>
            ) : (
              <ul className="space-y-0.5">
                {visibleThreads.map((thread) => {
                  const isUnread = !store.readThreads.includes(thread.id);
                  const msgs = store.messagesByThread[thread.id] ?? [];
                  const lastMsg =
                    msgs[msgs.length - 1] ??
                    thread.seedMessages[thread.seedMessages.length - 1];
                  const preview =
                    lastMsg.type === "heart"
                      ? lastMsg.sender === "me"
                        ? "You sent a heart"
                        : "Sent a heart"
                      : lastMsg.sender === "me"
                        ? `You: ${lastMsg.text}`
                        : lastMsg.text;

                  return (
                    <li key={thread.id}>
                      <Link
                        href={`/inbox/?thread=${thread.id}`}
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-zinc-100 dark:hover:bg-white/[0.07]"
                      >
                        <span
                          className={`inline-flex shrink-0 rounded-full ${
                            isUnread ? "p-[2px] ring-2 ring-[#027559] dark:ring-[#03bf93]" : ""
                          }`}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DEDCD5] !bg-black font-serif text-[14px] italic leading-none !text-white dark:border-white/15 dark:!bg-[#1c1c1c]">
                            {thread.avatarLabel}
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1">
                            <span
                              className={`truncate font-sans text-[13.5px] ${
                                isUnread
                                  ? "font-bold text-zinc-950 dark:text-white"
                                  : "font-medium text-zinc-900 dark:text-neutral-100"
                              }`}
                            >
                              {thread.name}
                            </span>
                            {thread.verified ? (
                              <span
                                aria-hidden="true"
                                className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#027559] !text-white dark:bg-[#03bf93] dark:!text-black"
                              >
                                <StoreIcon name="check" size={9} />
                              </span>
                            ) : null}
                          </span>
                          <span
                            className={`mt-0.5 block truncate font-sans text-[12px] ${
                              isUnread
                                ? "font-semibold text-zinc-900 dark:text-white"
                                : "text-zinc-500 dark:text-neutral-400"
                            }`}
                          >
                            {preview}
                          </span>
                        </span>
                        {isUnread ? (
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#027559] dark:bg-[#03bf93]"
                          />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Sticky Facebook-style Footer */}
          <div className="shrink-0 border-t border-[#DEDCD5] px-4 py-2.5 text-center dark:border-white/10">
            <Link
              href="/inbox/"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
            >
              <span>Open in full view</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export function DesktopNotificationsPopover({
  isLoggedIn,
  onClose,
  onOpenLogin,
}: {
  isLoggedIn: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}) {
  const notifState = useSyncExternalStore(
    subscribeNotifications,
    readNotificationsSnapshot,
    () => EMPTY_NOTIFICATIONS_STATE,
  );
  const [filter, setFilter] = useState<"all" | "shop" | "drops" | "unread">("all");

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

  const sections: { key: string; title: string; items: CatalogNotification[] }[] = [
    { key: "now_live", title: "Now Live", items: visibleItems.filter((i) => i.group === "now_live") },
    { key: "upcoming", title: "Upcoming", items: visibleItems.filter((i) => i.group === "upcoming") },
    { key: "shop", title: "Shop", items: visibleItems.filter((i) => i.group === "shop") },
  ].filter((s) => s.items.length > 0);

  return (
    <div
      role="dialog"
      aria-label="Notifications menu"
      className="flex max-h-[min(78dvh,560px)] w-[360px] flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white text-zinc-950 shadow-[0_24px_60px_rgba(0,0,0,0.28)] dark:border-white/15 dark:bg-[#141414] dark:text-[#f5f5f5] dark:shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-3.5">
        <h2 className="font-sans text-[1.25rem] font-bold tracking-[-0.02em] !text-zinc-950 dark:!text-white">
          Notifications
        </h2>
        {isLoggedIn && unreadItems.length > 0 ? (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(activeItems.map((i) => i.id))}
            className="cursor-pointer font-sans text-[12px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
          >
            Mark all read
          </button>
        ) : null}
      </div>

      {!isLoggedIn ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-900 dark:bg-white/[0.08] dark:text-white">
            <FacebookBellIcon size={22} />
          </span>
          <p className="mt-3.5 font-sans text-[14.5px] font-semibold text-zinc-950 dark:text-white">
            Sign in to view Notifications
          </p>
          <p className="mt-1 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
            Track Launchpad drop updates and Store arrivals in one feed.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
            className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg !bg-black px-5 font-sans text-[13px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            Sign in
          </button>
        </div>
      ) : (
        <>
          {/* Filter Pills */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 px-4 pb-2.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "shop", label: shopUnreadCount > 0 ? `Shop (${shopUnreadCount})` : "Shop" },
                { id: "drops", label: "Drops" },
                { id: "unread", label: unreadItems.length > 0 ? `Unread (${unreadItems.length})` : "Unread" },
              ] as const
            ).map((pill) => {
              const active = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(pill.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-sans text-[12px] font-semibold transition-colors ${
                    active
                      ? "bg-[#027559]/12 text-[#027559] dark:bg-[#03bf93]/18 dark:text-[#03bf93]"
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* List */}
          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {sections.length === 0 ? (
              <p className="px-4 py-10 text-center font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                {filter === "unread" ? "You're all caught up." : "No notifications in this section."}
              </p>
            ) : (
              <div className="space-y-3">
                {sections.map((section) => (
                  <div key={section.key}>
                    <p className="px-2.5 pb-1 pt-1 font-sans text-[13px] font-bold text-zinc-950 dark:text-white">
                      {section.title}
                    </p>
                    <ul className="space-y-0.5">
                      {section.items.map((item) => {
                        const isUnread = !notifState.readIds.includes(item.id);
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              onClick={() => {
                                markNotificationRead(item.id);
                                onClose();
                              }}
                              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-zinc-100 dark:hover:bg-white/[0.07]"
                            >
                              <span
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border !bg-black font-serif text-[13px] italic leading-none !text-white dark:!bg-[#1c1c1c] ${
                                  isUnread
                                    ? "border-[#027559] dark:border-[#03bf93]"
                                    : "border-[#DEDCD5] dark:border-white/15"
                                }`}
                              >
                                {item.avatarLabel}
                              </span>
                              <span className="min-w-0 flex-1 font-sans text-[12.5px] leading-[1.35] text-zinc-800 dark:text-neutral-200">
                                <span className="font-semibold text-zinc-950 dark:text-white">
                                  {item.actor}
                                </span>{" "}
                                <span>{item.message}</span>
                                <span className="mt-0.5 block truncate font-mono text-[9.5px] text-zinc-400 dark:text-neutral-500">
                                  {item.meta}
                                </span>
                              </span>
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
                              {isUnread ? (
                                <span
                                  aria-hidden="true"
                                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#027559] dark:bg-[#03bf93]"
                                />
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-[#DEDCD5] px-4 py-2.5 text-center dark:border-white/10">
            <Link
              href="/notifications/"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
            >
              <span>See all notifications</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
