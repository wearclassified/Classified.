"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { PrivateAuthGate } from "@/features/auth/components/private-auth-gate";
import {
  EMPTY_INBOX_STORE,
  INBOX_THREADS,
  appendInboxMessage,
  clearInboxThread,
  markThreadRead,
  readInboxSnapshot,
  readMemberHandleSnapshot,
  subscribeInbox,
  subscribeMemberHandle,
  toggleInboxReaction,
  toggleThreadMuted,
  toggleThreadPinned,
  toggleThreadUnread,
  unsendInboxMessage,
  type InboxAttachment,
  type InboxMessage,
  type InboxThreadMeta,
  type ReplyPreview,
  type ThreadId,
} from "../inbox-store";
import { StoreIcon } from "./store-icon";
import { ExpandViewIcon } from "./header-popovers";

const QUICK_REACTIONS = ["❤️", "🔥", "🖤", "💯", "🙌", "👏"];
const COMPOSER_EMOJIS = [
  "❤️",
  "🔥",
  "🖤",
  "💯",
  "🙌",
  "👏",
  "✨",
  "👀",
  "🫡",
  "📍",
  "🧵",
  "⚡",
];

function ComposeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z" />
    </svg>
  );
}

function InfoCircleIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v5" strokeWidth="2" />
      <circle cx="12" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DirectPlaneIcon({ size = 40 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 3 9.2 10.6" />
      <path d="M22 3 15 22l-5.8-8.4L2 10.6 22 3Z" />
    </svg>
  );
}

function ReplyIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 17 4 12 9 7" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

function SmileIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8.5 14.5s1.4 2 3.5 2 3.5-2 3.5-2" />
      <circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function PinIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 0-2H8a1 1 0 0 0 0 2 1 1 0 0 1 1 1Z" />
    </svg>
  );
}

function BellOffIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5" />
      <path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

function VerifiedBadge({ size = 14 }: { size?: number }) {
  return (
    <span
      aria-label="Official account"
      title="Official Classified. thread"
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#027559] !text-white dark:bg-[#03bf93] dark:!text-black"
    >
      <StoreIcon name="check" size={Math.max(8, size - 5)} />
    </span>
  );
}

function ThreadAvatar({
  label,
  sizeClass,
  textClass,
  unreadRing = false,
}: {
  label: string;
  sizeClass: string;
  textClass: string;
  unreadRing?: boolean;
}) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${
        unreadRing
          ? "p-[2px] ring-2 ring-[#027559] dark:ring-[#03bf93]"
          : ""
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-full border border-[#DEDCD5] !bg-black font-serif italic leading-none !text-white dark:border-white/15 dark:!bg-[#141414] ${sizeClass} ${textClass}`}
      >
        {label}
      </span>
    </span>
  );
}

function getBubbleRadius(
  isMe: boolean,
  prevSame: boolean,
  nextSame: boolean,
): string {
  if (!prevSame && !nextSame) return "rounded-[22px]";
  if (isMe) {
    if (!prevSame && nextSame) return "rounded-[22px] rounded-br-[6px]";
    if (prevSame && nextSame) return "rounded-[22px] rounded-r-[6px]";
    return "rounded-[22px] rounded-tr-[6px]";
  }
  if (!prevSame && nextSame) return "rounded-[22px] rounded-bl-[6px]";
  if (prevSame && nextSame) return "rounded-[22px] rounded-l-[6px]";
  return "rounded-[22px] rounded-tl-[6px]";
}

function SharedAttachmentCard({ attachment }: { attachment: InboxAttachment }) {
  if (attachment.kind === "style") {
    return (
      <Link
        href={attachment.href}
        className="group block w-[260px] max-w-[76vw] overflow-hidden rounded-[20px] border border-[#DEDCD5] bg-white transition-colors hover:border-zinc-950/30 dark:border-white/15 dark:bg-[#141414] dark:hover:border-white/30"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-[#1c1c1c]">
          <Image
            src={attachment.image}
            alt={attachment.imageAlt}
            fill
            sizes="260px"
            unoptimized
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute left-2.5 top-2.5 rounded-full !bg-black/80 px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] !text-white backdrop-blur-sm">
            {attachment.eyebrow}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 px-3.5 py-3">
          <div className="min-w-0">
            <p className="truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
              {attachment.title}
            </p>
            <p className="mt-0.5 truncate font-mono text-[9.5px] text-zinc-500 dark:text-neutral-400">
              {attachment.subtitle}
            </p>
          </div>
          <StoreIcon
            name="arrow-up-right"
            size={15}
            className="shrink-0 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#027559] dark:group-hover:text-[#03bf93]"
          />
        </div>
      </Link>
    );
  }

  return (
    <div className="w-[272px] max-w-[78vw] overflow-hidden rounded-[20px] border border-[#DEDCD5] bg-white dark:border-white/15 dark:bg-[#141414]">
      <div className="border-b border-[#DEDCD5]/80 px-3.5 py-2.5 dark:border-white/10">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
          {attachment.title}
        </p>
      </div>
      <ul className="divide-y divide-[#DEDCD5]/70 dark:divide-white/[0.08]">
        {attachment.items.map((item) => (
          <li key={item.href + item.label}>
            <Link
              href={item.href}
              className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.05]"
            >
              <span className="min-w-0">
                <span className="block truncate font-sans text-[13px] font-semibold text-zinc-950 dark:text-white">
                  {item.label}
                </span>
                <span className="block truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
                  {item.meta}
                </span>
              </span>
              <StoreIcon
                name="arrow-up-right"
                size={14}
                className="shrink-0 text-zinc-400 transition-colors group-hover:text-[#027559] dark:group-hover:text-[#03bf93]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InboxPage() {
  return (
    <PrivateAuthGate
      sectionLabel="Inbox"
      description="Sign in to view and manage your Inbox messages."
    >
      <InboxPageContent />
    </PrivateAuthGate>
  );
}

function InboxPageContent() {
  const store = useSyncExternalStore(subscribeInbox, readInboxSnapshot, () => EMPTY_INBOX_STORE);
  const memberHandle = useSyncExternalStore(
    subscribeMemberHandle,
    readMemberHandleSnapshot,
    () => "wearclassified",
  );

  const [selectedThreadId, setSelectedThreadId] = useState<ThreadId | null>(null);
  const [sidebarTab, setSidebarTab] = useState<"primary" | "shop" | "unread">("primary");
  const [searchQuery, setSearchQuery] = useState("");
  const [composerText, setComposerText] = useState("");
  const [replyingTo, setReplyingTo] = useState<ReplyPreview | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [newMessageQuery, setNewMessageQuery] = useState("");
  const [newMessagePick, setNewMessagePick] = useState<ThreadId>("studio");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [reactionBarMsgId, setReactionBarMsgId] = useState<string | null>(null);
  const [activeActionMsgId, setActiveActionMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [fullView, setFullView] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLInputElement>(null);
  const lastTapRef = useRef<{ id: string; at: number } | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const param = new URLSearchParams(window.location.search).get("thread");
      if (param === "studio" || param === "drops" || param === "shop" || param === "care") {
        setSelectedThreadId(param);
        markThreadRead(param);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!fullView) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [fullView]);

  const activeThread = useMemo(
    () => (selectedThreadId ? INBOX_THREADS.find((t) => t.id === selectedThreadId) ?? null : null),
    [selectedThreadId],
  );

  const userMessages = useMemo(
    () => (activeThread ? store.messagesByThread[activeThread.id] ?? [] : []),
    [activeThread, store.messagesByThread],
  );

  const unreadCount = useMemo(
    () => INBOX_THREADS.filter((t) => !store.readThreads.includes(t.id)).length,
    [store.readThreads],
  );

  const shopUnreadCount = useMemo(
    () =>
      INBOX_THREADS.filter(
        (t) => t.section === "shop" && !store.readThreads.includes(t.id),
      ).length,
    [store.readThreads],
  );

  const sortedAndFilteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = INBOX_THREADS.filter((thread) => {
      if (sidebarTab === "primary" && thread.section !== "general") {
        return false;
      }
      if (sidebarTab === "shop" && thread.section !== "shop") {
        return false;
      }
      if (sidebarTab === "unread" && store.readThreads.includes(thread.id)) {
        return false;
      }
      if (!q) return true;
      const msgs = store.messagesByThread[thread.id] ?? [];
      const last = msgs[msgs.length - 1] ?? thread.seedMessages[thread.seedMessages.length - 1];
      return (
        thread.name.toLowerCase().includes(q) ||
        thread.handle.toLowerCase().includes(q) ||
        (last?.text.toLowerCase().includes(q) ?? false)
      );
    });
    return [...list].sort((a, b) => {
      const aPinned = store.pinnedThreads.includes(a.id) ? 1 : 0;
      const bPinned = store.pinnedThreads.includes(b.id) ? 1 : 0;
      return bPinned - aPinned;
    });
  }, [searchQuery, sidebarTab, store.messagesByThread, store.pinnedThreads, store.readThreads]);

  const modalFilteredThreads = useMemo(() => {
    const q = newMessageQuery.trim().toLowerCase();
    if (!q) return INBOX_THREADS;
    return INBOX_THREADS.filter(
      (t) => t.name.toLowerCase().includes(q) || t.handle.toLowerCase().includes(q),
    );
  }, [newMessageQuery]);

  const lastUserMsgId = userMessages.length > 0 ? userMessages[userMessages.length - 1].id : null;

  useEffect(() => {
    if (!activeThread) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeThread, userMessages.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (emojiPickerOpen) {
        setEmojiPickerOpen(false);
      } else if (reactionBarMsgId) {
        setReactionBarMsgId(null);
      } else if (newMessageOpen) {
        setNewMessageOpen(false);
      } else if (replyingTo) {
        setReplyingTo(null);
      } else if (detailsOpen) {
        setDetailsOpen(false);
      } else if (activeActionMsgId) {
        setActiveActionMsgId(null);
      } else if (fullView) {
        setFullView(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeActionMsgId, detailsOpen, emojiPickerOpen, fullView, newMessageOpen, reactionBarMsgId, replyingTo]);

  const openThread = (threadId: ThreadId, focusInput = false) => {
    setSelectedThreadId(threadId);
    setConfirmClear(false);
    setReplyingTo(null);
    setReactionBarMsgId(null);
    setActiveActionMsgId(null);
    setEmojiPickerOpen(false);
    markThreadRead(threadId);
    if (focusInput) {
      window.setTimeout(() => composerRef.current?.focus({ preventScroll: true }), 80);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeThread || !composerText.trim()) return;
    appendInboxMessage(activeThread.id, {
      text: composerText,
      type: "text",
      replyTo: replyingTo ?? undefined,
    });
    setComposerText("");
    setReplyingTo(null);
    setEmojiPickerOpen(false);
    setConfirmClear(false);
  };

  const handleSendHeart = () => {
    if (!activeThread) return;
    appendInboxMessage(activeThread.id, {
      text: "❤️",
      type: "heart",
      replyTo: replyingTo ?? undefined,
    });
    setReplyingTo(null);
    setEmojiPickerOpen(false);
    setConfirmClear(false);
  };

  const handleCopyMessage = async (msg: InboxMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedMsgId(msg.id);
      window.setTimeout(() => {
        setCopiedMsgId((prev) => (prev === msg.id ? null : prev));
      }, 1400);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const jumpToMessage = (messageId: string) => {
    const el = document.getElementById(`inbox-msg-${messageId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMsgId(messageId);
    window.setTimeout(() => {
      setHighlightedMsgId((prev) => (prev === messageId ? null : prev));
    }, 1200);
  };

  const handleBubbleTap = (msgId: string, timeStamp: number) => {
    if (
      lastTapRef.current &&
      lastTapRef.current.id === msgId &&
      timeStamp - lastTapRef.current.at < 300
    ) {
      toggleInboxReaction(msgId, "❤️");
      lastTapRef.current = null;
      setActiveActionMsgId(null);
      return;
    }
    lastTapRef.current = { id: msgId, at: timeStamp };
    setActiveActionMsgId((prev) => (prev === msgId ? null : msgId));
  };

  const isThreadPinned = activeThread ? store.pinnedThreads.includes(activeThread.id) : false;
  const isThreadMuted = activeThread ? store.mutedThreads.includes(activeThread.id) : false;

  const renderMessageRow = (
    msg: InboxMessage,
    index: number,
    list: InboxMessage[],
    thread: InboxThreadMeta,
    isSeed: boolean,
  ) => {
    const isMe = msg.sender === "me";
    const prev = list[index - 1];
    const next = list[index + 1];
    const prevSame = Boolean(prev && prev.sender === msg.sender);
    const nextSame = Boolean(next && next.sender === msg.sender);
    const isHeart = msg.type === "heart";
    const reaction = store.reactionsById[msg.id];
    const isActionOpen = activeActionMsgId === msg.id || reactionBarMsgId === msg.id;
    const showAvatar = !isMe && !nextSame;
    const showSavedReceipt = isMe && !isSeed && msg.id === lastUserMsgId;

    return (
      <div
        key={msg.id}
        id={`inbox-msg-${msg.id}`}
        className={`group/msg flex flex-col ${isMe ? "items-end" : "items-start"} ${
          prevSame ? "mt-0.5" : "mt-3"
        } ${reaction ? "mb-3" : ""}`}
      >
        {/* IG Quoted Reply Strip */}
        {msg.replyTo ? (
          <div className={`mb-1 max-w-[78%] ${isMe ? "mr-1 text-right" : "ml-9 text-left"}`}>
            <p className="mb-0.5 font-sans text-[10.5px] text-zinc-500 dark:text-neutral-400">
              {isMe ? `You replied to ${msg.replyTo.senderLabel}` : `Replied to ${msg.replyTo.senderLabel}`}
            </p>
            <button
              type="button"
              onClick={() => jumpToMessage(msg.replyTo!.id)}
              className={`inline-block max-w-full cursor-pointer truncate rounded-2xl border border-[#DEDCD5]/80 bg-zinc-50 px-3 py-1.5 font-sans text-[12px] text-zinc-500 transition-colors hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-400 dark:hover:text-white ${
                isMe ? "rounded-br-sm" : "rounded-bl-sm"
              }`}
            >
              {msg.replyTo.text}
            </button>
          </div>
        ) : null}

        <div
          className={`flex max-w-full items-center gap-1.5 ${
            isMe ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Incoming Avatar Slot (bottom-aligned on final bubble in run) */}
          {!isMe ? (
            <div className="flex w-7 shrink-0 items-end self-end">
              {showAvatar ? (
                <ThreadAvatar
                  label={thread.avatarLabel}
                  sizeClass="h-7 w-7"
                  textClass="text-[10.5px]"
                />
              ) : null}
            </div>
          ) : null}

          {/* Bubble Wrapper */}
          <div className="relative max-w-[76vw] sm:max-w-[440px]">
            <div
              onDoubleClick={() => toggleInboxReaction(msg.id, "❤️")}
              onClick={(e) => {
                e.stopPropagation();
                handleBubbleTap(msg.id, e.timeStamp);
              }}
              className={`select-text break-words transition-[box-shadow,transform] duration-200 ${
                isHeart
                  ? "cursor-pointer px-1 py-0.5 text-[2.45rem] leading-none"
                  : `cursor-pointer px-3.5 py-2.5 font-sans text-[14px] leading-[1.42] ${getBubbleRadius(
                      isMe,
                      prevSame,
                      nextSame,
                    )} ${
                      isMe
                        ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                        : "bg-zinc-100 text-zinc-950 dark:bg-[#262626] dark:text-[#f5f5f5]"
                    }`
              } ${
                highlightedMsgId === msg.id
                  ? "ring-2 ring-[#027559] ring-offset-2 ring-offset-white dark:ring-[#03bf93] dark:ring-offset-[#080808]"
                  : ""
              }`}
            >
              {msg.text}
            </div>

            {/* Reaction Badge tucked onto bottom corner (authentic IG!) */}
            {reaction ? (
              <button
                type="button"
                aria-label={`Remove ${reaction} reaction`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleInboxReaction(msg.id, reaction);
                }}
                className={`absolute -bottom-2.5 z-10 inline-flex h-[22px] min-w-[26px] cursor-pointer items-center justify-center rounded-full border-2 border-white bg-zinc-100 px-1.5 text-[12px] leading-none shadow-sm transition-transform hover:scale-110 dark:border-[#080808] dark:bg-[#2a2a2a] ${
                  isMe ? "right-2" : "left-2"
                }`}
              >
                {reaction}
              </button>
            ) : null}

            {/* Floating Quick Reaction Bar */}
            {reactionBarMsgId === msg.id ? (
              <div
                role="toolbar"
                aria-label="React to message"
                className={`absolute -top-11 z-20 flex items-center gap-0.5 rounded-full border border-[#DEDCD5] bg-white px-2 py-1 shadow-lg dark:border-white/15 dark:bg-[#1a1a1a] ${
                  isMe ? "right-0" : "left-0"
                }`}
              >
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`React with ${emoji}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleInboxReaction(msg.id, emoji);
                      setReactionBarMsgId(null);
                      setActiveActionMsgId(null);
                    }}
                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[17px] transition-transform hover:scale-125 ${
                      reaction === emoji ? "bg-zinc-200/80 dark:bg-white/15" : ""
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Hover / Tap Floating Message Actions */}
          <div
            className={`flex items-center gap-0.5 transition-opacity duration-150 ${
              isActionOpen
                ? "opacity-100"
                : "pointer-events-none opacity-0 group-focus-within/msg:pointer-events-auto group-focus-within/msg:opacity-100 md:group-hover/msg:pointer-events-auto md:group-hover/msg:opacity-100"
            }`}
          >
            <button
              type="button"
              aria-label="React"
              title="React"
              onClick={(e) => {
                e.stopPropagation();
                setReactionBarMsgId((prev) => (prev === msg.id ? null : msg.id));
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <SmileIcon size={15} />
            </button>
            <button
              type="button"
              aria-label="Reply"
              title="Reply"
              onClick={(e) => {
                e.stopPropagation();
                setReplyingTo({
                  id: msg.id,
                  senderLabel: isMe ? "yourself" : thread.name,
                  text: msg.text,
                });
                setReactionBarMsgId(null);
                setActiveActionMsgId(null);
                composerRef.current?.focus({ preventScroll: true });
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ReplyIcon size={14} />
            </button>
            {!isHeart ? (
              <button
                type="button"
                aria-label={copiedMsgId === msg.id ? "Copied" : "Copy message"}
                title={copiedMsgId === msg.id ? "Copied" : "Copy"}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleCopyMessage(msg);
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {copiedMsgId === msg.id ? (
                  <StoreIcon name="check" size={13} className="text-[#027559] dark:text-[#03bf93]" />
                ) : (
                  <CopyIcon size={13} />
                )}
              </button>
            ) : null}
            {isMe && !isSeed ? (
              <button
                type="button"
                aria-label="Unsend message"
                title="Unsend"
                onClick={(e) => {
                  e.stopPropagation();
                  unsendInboxMessage(thread.id, msg.id);
                  setReactionBarMsgId(null);
                  setActiveActionMsgId(null);
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-neutral-500 dark:hover:bg-red-500/15 dark:hover:text-red-400"
              >
                <StoreIcon name="trash" size={13} />
              </button>
            ) : null}
          </div>
        </div>

        {/* Receipt under very last outgoing message */}
        {showSavedReceipt ? (
          <span className="mt-1 px-1 font-sans text-[10.5px] text-zinc-400 dark:text-neutral-500">
            Saved locally{msg.createdAt ? ` · ${msg.createdAt}` : ""}
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <div
      className={
        fullView
          ? "fixed inset-0 z-50 flex h-dvh w-dvw flex-col bg-[#ffffff] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]"
          : "inbox-desktop-shell flex w-full flex-col bg-[#ffffff] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]"
      }
    >
      <div
        className={`grid h-full min-h-0 w-full grid-cols-1 border-[#DEDCD5] dark:border-white/10 md:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[392px_minmax(0,1fr)] ${
          fullView ? "max-w-none" : "mx-auto max-w-[1280px] xl:border-x"
        }`}
      >
        {/* LEFT PANE — Instagram Direct Thread List */}
        <aside
          aria-label="Direct messages"
          className={`flex h-full min-h-0 flex-col border-[#DEDCD5] dark:border-white/10 md:border-r ${
            activeThread ? "hidden md:flex" : "flex"
          }`}
        >
          {/* IG Top Handle Bar */}
          <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-4 sm:px-5 sm:pt-5">
            <Link
              href="/profile/"
              className="group flex min-w-0 items-center gap-1.5 rounded-lg py-1 pr-2 transition-opacity hover:opacity-75"
            >
              <h1 className="truncate font-sans text-[1.25rem] font-bold tracking-[-0.025em] text-zinc-950 dark:text-white">
                {memberHandle}
              </h1>
              <StoreIcon
                name="chevron-down"
                size={16}
                className="shrink-0 text-zinc-700 dark:text-neutral-300"
              />
            </Link>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                aria-label={fullView ? "Exit full view" : "Open in full view"}
                title={fullView ? "Exit full view" : "Open in full view"}
                aria-pressed={fullView}
                onClick={() => setFullView((prev) => !prev)}
                className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-950 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10 lg:inline-flex"
              >
                <ExpandViewIcon expanded={fullView} size={17} />
              </button>
              <button
                type="button"
                aria-label="New message"
                title="New message"
                onClick={() => {
                  setNewMessagePick(activeThread?.id ?? "studio");
                  setNewMessageQuery("");
                  setNewMessageOpen(true);
                }}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-950 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10"
              >
                <ComposeIcon size={20} />
              </button>
            </div>
          </div>

          {/* Search Pill */}
          <div className="shrink-0 px-4 py-2 sm:px-5">
            <div className="relative">
              <StoreIcon
                name="search"
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-neutral-500"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search conversations"
                className="h-9 w-full rounded-xl bg-zinc-100 pl-9 pr-8 font-sans text-[13.5px] text-zinc-950 outline-none placeholder:text-zinc-500 focus:ring-1 focus:ring-[#027559] dark:bg-white/[0.09] dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-[#03bf93]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-zinc-300 text-zinc-700 hover:bg-zinc-400 dark:bg-white/20 dark:text-white"
                >
                  <StoreIcon name="close" size={11} />
                </button>
              ) : null}
            </div>
          </div>

          {/* Messages / Shop / Unread Tabs (IG Direct strip) */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#DEDCD5]/80 px-4 pt-1 dark:border-white/10 sm:px-5">
            <div className="flex items-center gap-4 sm:gap-5" role="tablist" aria-label="Message sections">
              {(
                [
                  { id: "primary", label: "Messages" },
                  {
                    id: "shop",
                    label: shopUnreadCount > 0 ? `Shop (${shopUnreadCount})` : "Shop",
                  },
                  {
                    id: "unread",
                    label: unreadCount > 0 ? `Unread (${unreadCount})` : "Unread",
                  },
                ] as const
              ).map((tab) => {
                const isActive = sidebarTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSidebarTab(tab.id)}
                    className={`relative cursor-pointer pb-2.5 pt-1.5 font-sans text-[13.5px] transition-colors ${
                      isActive
                        ? "font-bold text-zinc-950 dark:text-white"
                        : "font-medium text-zinc-500 hover:text-zinc-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                    }`}
                  >
                    {tab.label}
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-zinc-950 dark:bg-white"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
            <Link
              href="/contact/"
              className="pb-2.5 pt-1.5 font-sans text-[12px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
            >
              Contact
            </Link>
          </div>

          {/* Conversations List */}
          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto py-1.5">
            {sortedAndFilteredThreads.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-sans text-[14px] font-semibold text-zinc-950 dark:text-white">
                  {sidebarTab === "unread"
                    ? "No unread messages"
                    : sidebarTab === "shop"
                      ? "No shop chats found"
                      : "No chats found"}
                </p>
                <p className="mt-1 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                  {sidebarTab === "unread"
                    ? "You're caught up across every local thread."
                    : `No conversations match "${searchQuery}".`}
                </p>
              </div>
            ) : (
              <ul>
                {sortedAndFilteredThreads.map((thread) => {
                  const isSelected = selectedThreadId === thread.id;
                  const isUnread = !store.readThreads.includes(thread.id);
                  const isPinned = store.pinnedThreads.includes(thread.id);
                  const isMuted = store.mutedThreads.includes(thread.id);
                  const threadMsgs = store.messagesByThread[thread.id] ?? [];
                  const lastMsg =
                    threadMsgs[threadMsgs.length - 1] ??
                    thread.seedMessages[thread.seedMessages.length - 1];
                  const previewText =
                    lastMsg.type === "heart"
                      ? lastMsg.sender === "me"
                        ? "You sent a heart"
                        : "Sent a heart"
                      : lastMsg.sender === "me"
                        ? `You: ${lastMsg.text}`
                        : lastMsg.text;

                  return (
                    <li key={thread.id}>
                      <button
                        type="button"
                        onClick={() => openThread(thread.id)}
                        className={`flex w-full cursor-pointer items-center gap-3.5 px-4 py-2.5 text-left transition-colors sm:px-5 ${
                          isSelected
                            ? "bg-zinc-100 dark:bg-white/[0.09]"
                            : "hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        <ThreadAvatar
                          label={thread.avatarLabel}
                          sizeClass="h-14 w-14"
                          textClass="text-[15px]"
                          unreadRing={isUnread}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`truncate font-sans text-[14px] ${
                                isUnread
                                  ? "font-bold text-zinc-950 dark:text-white"
                                  : "font-medium text-zinc-950 dark:text-white"
                              }`}
                            >
                              {thread.name}
                            </span>
                            {thread.verified ? <VerifiedBadge size={14} /> : null}
                            {isPinned ? (
                              <span
                                aria-label="Pinned"
                                className="shrink-0 text-zinc-400 dark:text-neutral-500"
                              >
                                <PinIcon size={11} />
                              </span>
                            ) : null}
                            {isMuted ? (
                              <span
                                aria-label="Muted"
                                className="shrink-0 text-zinc-400 dark:text-neutral-500"
                              >
                                <BellOffIcon size={11} />
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5">
                            <span
                              className={`min-w-0 flex-1 truncate font-sans text-[13px] ${
                                isUnread
                                  ? "font-semibold text-zinc-950 dark:text-white"
                                  : "text-zinc-500 dark:text-neutral-400"
                              }`}
                            >
                              {previewText}
                            </span>
                            {lastMsg.createdAt ? (
                              <span className="shrink-0 font-sans text-[11px] text-zinc-400 dark:text-neutral-500">
                                · {lastMsg.createdAt}
                              </span>
                            ) : null}
                          </span>
                        </span>
                        {isUnread ? (
                          <span
                            aria-label="Unread conversation"
                            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#027559] dark:bg-[#03bf93]"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* RIGHT PANE — Empty State OR Active Thread + Optional Details Column */}
        <section
          aria-label={activeThread ? activeThread.name : "Messages"}
          className={`relative flex h-full min-h-0 min-w-0 flex-1 ${
            activeThread ? "flex" : "hidden md:flex"
          }`}
        >
          {!activeThread ? (
            /* Classic Instagram Web "Your messages" Empty State */
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <span className="inline-flex h-24 w-24 items-center justify-center rounded-full border-2 border-zinc-950 text-zinc-950 dark:border-white dark:text-white">
                <DirectPlaneIcon size={42} />
              </span>
              <h2 className="mt-5 font-sans text-[1.25rem] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white">
                Your messages
              </h2>
              <p className="mt-1.5 max-w-xs font-sans text-[13.5px] text-zinc-500 dark:text-neutral-400">
                Save local preview notes or open Studio, Drop Concierge, and Client Care threads.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewMessagePick("studio");
                  setNewMessageQuery("");
                  setNewMessageOpen(true);
                }}
                className="mt-5 cursor-pointer rounded-xl !bg-black px-5 py-2.5 font-sans text-[13.5px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
              >
                Send message
              </button>
            </div>
          ) : (
            <div className="flex h-full min-h-0 min-w-0 flex-1">
              {/* Active Chat Column */}
              <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
                {/* Sticky Thread Header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#DEDCD5] px-3 py-3 dark:border-white/10 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      aria-label="Back to messages"
                      onClick={() => {
                        setSelectedThreadId(null);
                        setDetailsOpen(false);
                        setReactionBarMsgId(null);
                        setActiveActionMsgId(null);
                      }}
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-800 hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/10 md:hidden"
                    >
                      <span aria-hidden="true" className="text-xl leading-none">
                        ←
                      </span>
                    </button>
                    <ThreadAvatar
                      label={activeThread.avatarLabel}
                      sizeClass="h-10 w-10 sm:h-11 sm:w-11"
                      textClass="text-[13.5px]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-sans text-[15px] font-semibold text-zinc-950 dark:text-white">
                          {activeThread.name}
                        </p>
                        {activeThread.verified ? <VerifiedBadge size={14} /> : null}
                      </div>
                      <p className="truncate font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                        {activeThread.handle}
                        {isThreadMuted ? " · Muted" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      href={activeThread.quickLinkHref}
                      className="hidden rounded-lg bg-zinc-100 px-3 py-1.5 font-sans text-[12px] font-semibold text-zinc-900 transition-colors hover:bg-zinc-200 dark:bg-white/[0.09] dark:text-neutral-100 dark:hover:bg-white/[0.15] sm:inline-flex"
                    >
                      {activeThread.quickLinkLabel}
                    </Link>
                    <button
                      type="button"
                      aria-label={fullView ? "Exit full view" : "Open in full view"}
                      title={fullView ? "Exit full view" : "Open in full view"}
                      aria-pressed={fullView}
                      onClick={() => setFullView((prev) => !prev)}
                      className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-950 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10 lg:inline-flex"
                    >
                      <ExpandViewIcon expanded={fullView} size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Conversation details"
                      aria-expanded={detailsOpen}
                      onClick={() => {
                        setDetailsOpen((prev) => !prev);
                        setConfirmClear(false);
                      }}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-950 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10"
                    >
                      <span
                        className={detailsOpen ? "text-[#027559] dark:text-[#03bf93]" : ""}
                      >
                        <InfoCircleIcon size={22} />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Scrollable Message Stream */}
                <div
                  onClick={() => {
                    setActiveActionMsgId(null);
                    setReactionBarMsgId(null);
                  }}
                  className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5 sm:py-6"
                >
                  {/* Classic IG Profile Intro */}
                  <div className="flex flex-col items-center pb-7 pt-2 text-center">
                    <ThreadAvatar
                      label={activeThread.avatarLabel}
                      sizeClass="h-[88px] w-[88px]"
                      textClass="text-[2rem]"
                    />
                    <div className="mt-3.5 flex items-center gap-1.5">
                      <p className="font-sans text-[1.15rem] font-bold tracking-[-0.015em] text-zinc-950 dark:text-white">
                        {activeThread.name}
                      </p>
                      {activeThread.verified ? <VerifiedBadge size={15} /> : null}
                    </div>
                    <p className="mt-0.5 font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                      {activeThread.handle} · Classified.
                    </p>
                    <p className="mt-1 max-w-xs font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                      {activeThread.bio}
                    </p>
                    <Link
                      href={activeThread.quickLinkHref}
                      className="mt-3.5 inline-flex rounded-lg bg-zinc-100 px-4 py-1.5 font-sans text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 dark:bg-white/[0.1] dark:text-white dark:hover:bg-white/[0.16]"
                    >
                      {activeThread.quickLinkLabel}
                    </Link>
                  </div>

                  {/* Seed Messages */}
                  {activeThread.seedMessages.map((msg, idx, arr) =>
                    renderMessageRow(msg, idx, arr, activeThread, true),
                  )}

                  {/* Authentic IG Shared Card Attachment */}
                  {activeThread.attachment ? (
                    <div className="mt-2.5 flex items-end gap-1.5">
                      <div className="w-7 shrink-0" />
                      <SharedAttachmentCard attachment={activeThread.attachment} />
                    </div>
                  ) : null}

                  {/* User Local Messages */}
                  {userMessages.length > 0 ? (
                    <>
                      <div className="my-5 flex items-center justify-center">
                        <span className="font-sans text-[11px] font-medium text-zinc-400 dark:text-neutral-500">
                          Today · Local preview
                        </span>
                      </div>
                      {userMessages.map((msg, idx, arr) =>
                        renderMessageRow(msg, idx, arr, activeThread, false),
                      )}
                    </>
                  ) : null}
                  <div ref={endRef} className="h-2" />
                </div>

                {/* IG Floating Pill Composer */}
                <div className="shrink-0 px-3 pb-3 pt-1.5 sm:px-5 sm:pb-4">
                  {/* Replying To Strip */}
                  {replyingTo ? (
                    <div className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#DEDCD5]/80 bg-zinc-50 px-3.5 py-2 dark:border-white/10 dark:bg-white/[0.05]">
                      <div className="min-w-0">
                        <p className="font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
                          Replying to{" "}
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {replyingTo.senderLabel}
                          </span>
                        </p>
                        <p className="truncate font-sans text-[12.5px] text-zinc-700 dark:text-neutral-300">
                          {replyingTo.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Cancel reply"
                        onClick={() => setReplyingTo(null)}
                        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 dark:text-neutral-400 dark:hover:bg-white/15"
                      >
                        <StoreIcon name="close" size={13} />
                      </button>
                    </div>
                  ) : null}

                  <div className="relative">
                    {/* Quick Emoji Popover */}
                    {emojiPickerOpen ? (
                      <div
                        role="dialog"
                        aria-label="Insert emoji"
                        className="absolute bottom-[calc(100%+8px)] left-0 z-20 grid grid-cols-6 gap-1 rounded-2xl border border-[#DEDCD5] bg-white p-2 shadow-xl dark:border-white/15 dark:bg-[#1a1a1a]"
                      >
                        {COMPOSER_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              setComposerText((prev) => `${prev}${emoji}`);
                              setEmojiPickerOpen(false);
                              composerRef.current?.focus();
                            }}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[19px] transition-colors hover:bg-zinc-100 dark:hover:bg-white/10"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    <form
                      onSubmit={handleSubmit}
                      className="flex h-11 items-center gap-2 rounded-full border border-[#DEDCD5] bg-white px-2.5 transition-colors focus-within:border-zinc-950/40 dark:border-white/20 dark:bg-[#080808] dark:focus-within:border-white/40"
                    >
                      <button
                        type="button"
                        aria-label="Add emoji"
                        aria-expanded={emojiPickerOpen}
                        onClick={() => setEmojiPickerOpen((prev) => !prev)}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/10"
                      >
                        <SmileIcon size={20} />
                      </button>

                      <label htmlFor="inbox-composer" className="sr-only">
                        Message {activeThread.name}
                      </label>
                      <input
                        ref={composerRef}
                        id="inbox-composer"
                        type="text"
                        value={composerText}
                        onChange={(e) => setComposerText(e.target.value)}
                        placeholder="Message..."
                        maxLength={500}
                        className="h-full min-w-0 flex-1 bg-transparent font-sans text-[14px] text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-neutral-500"
                      />

                      {composerText.trim() ? (
                        <button
                          type="submit"
                          className="shrink-0 cursor-pointer px-2.5 font-sans text-[14px] font-bold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
                        >
                          Send
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label="Send heart"
                          title="Send heart"
                          onClick={handleSendHeart}
                          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-900 transition-transform hover:bg-zinc-100 active:scale-90 dark:text-white dark:hover:bg-white/10"
                        >
                          <StoreIcon name="heart" size={20} />
                        </button>
                      )}
                    </form>
                  </div>

                  <p className="mt-1.5 text-center font-sans text-[10.5px] text-zinc-400 dark:text-neutral-500">
                    Saved locally in this browser · Use{" "}
                    <Link
                      href="/contact/"
                      className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-700 dark:decoration-white/20 dark:hover:text-neutral-300"
                    >
                      Contact
                    </Link>{" "}
                    for live replies
                  </p>
                </div>
              </div>

              {/* Details Panel — Inline on xl, Slide-over Drawer on smaller screens */}
              {detailsOpen ? (
                <>
                  <button
                    type="button"
                    aria-label="Close details panel"
                    onClick={() => setDetailsOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40 xl:hidden"
                  />
                  <aside
                    aria-label="Conversation details"
                    className="fixed inset-y-0 right-0 z-50 flex w-[284px] max-w-[88vw] flex-col border-l border-[#DEDCD5] bg-white dark:border-white/10 dark:bg-[#080808] xl:static xl:z-auto xl:h-full"
                  >
                    <div className="flex shrink-0 items-center justify-between border-b border-[#DEDCD5] px-5 py-[18px] dark:border-white/10">
                      <h2 className="font-sans text-[16px] font-bold text-zinc-950 dark:text-white">
                        Details
                      </h2>
                      <button
                        type="button"
                        aria-label="Close details"
                        onClick={() => setDetailsOpen(false)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/10 xl:hidden"
                      >
                        <StoreIcon name="close" size={16} />
                      </button>
                    </div>

                    <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-5 py-4">
                      {/* Toggles */}
                      <div className="space-y-4 border-b border-[#DEDCD5] pb-5 dark:border-white/10">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-sans text-[14px] text-zinc-950 dark:text-white">
                            Mute messages
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isThreadMuted}
                            aria-label="Mute messages"
                            onClick={() => toggleThreadMuted(activeThread.id)}
                            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                              isThreadMuted
                                ? "bg-[#027559] dark:bg-[#03bf93]"
                                : "bg-zinc-300 dark:bg-white/20"
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                isThreadMuted ? "translate-x-[22px]" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="font-sans text-[14px] text-zinc-950 dark:text-white">
                            Pin conversation
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isThreadPinned}
                            aria-label="Pin conversation"
                            onClick={() => toggleThreadPinned(activeThread.id)}
                            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                              isThreadPinned
                                ? "bg-[#027559] dark:bg-[#03bf93]"
                                : "bg-zinc-300 dark:bg-white/20"
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                isThreadPinned ? "translate-x-[22px]" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Account summary */}
                      <div className="border-b border-[#DEDCD5] py-5 dark:border-white/10">
                        <p className="mb-3 font-sans text-[13px] font-semibold text-zinc-950 dark:text-white">
                          Thread Info
                        </p>
                        <div className="flex items-center gap-3">
                          <ThreadAvatar
                            label={activeThread.avatarLabel}
                            sizeClass="h-12 w-12"
                            textClass="text-[14px]"
                          />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1 truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                              {activeThread.name}
                              {activeThread.verified ? <VerifiedBadge size={13} /> : null}
                            </p>
                            <p className="truncate font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                              {activeThread.handle}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Real Quick Links */}
                      <div className="border-b border-[#DEDCD5] py-5 dark:border-white/10">
                        <p className="mb-2.5 font-sans text-[13px] font-semibold text-zinc-950 dark:text-white">
                          Quick Links
                        </p>
                        <ul className="space-y-1">
                          {activeThread.detailsLinks.map((link) => (
                            <li key={link.href + link.label}>
                              <Link
                                href={link.href}
                                className="flex items-center justify-between rounded-lg px-2 py-2 font-sans text-[13.5px] text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                              >
                                <span>{link.label}</span>
                                <StoreIcon name="arrow-up-right" size={14} className="text-zinc-400" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Thread Actions */}
                      <div className="space-y-1 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            toggleThreadUnread(activeThread.id);
                            setDetailsOpen(false);
                            setSelectedThreadId(null);
                          }}
                          className="w-full cursor-pointer rounded-lg px-2 py-2.5 text-left font-sans text-[14px] text-zinc-800 transition-colors hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                        >
                          Mark as unread
                        </button>
                        {userMessages.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirmClear) {
                                clearInboxThread(activeThread.id);
                                setConfirmClear(false);
                                setDetailsOpen(false);
                              } else {
                                setConfirmClear(true);
                              }
                            }}
                            className="w-full cursor-pointer rounded-lg px-2 py-2.5 text-left font-sans text-[14px] font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                          >
                            {confirmClear ? "Confirm clear local chat" : "Delete local messages"}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </aside>
                </>
              ) : null}
            </div>
          )}
        </section>
      </div>

      {/* New Message Modal (classic IG Direct picker) */}
      {newMessageOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New message"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNewMessageOpen(false);
          }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="flex w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white shadow-2xl dark:border-white/15 dark:bg-[#1a1a1a]">
            <div className="flex items-center justify-between border-b border-[#DEDCD5] px-4 py-3.5 dark:border-white/10">
              <span className="w-8" aria-hidden="true" />
              <h2 className="font-sans text-[15.5px] font-bold text-zinc-950 dark:text-white">
                New message
              </h2>
              <button
                type="button"
                aria-label="Close new message dialog"
                onClick={() => setNewMessageOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-700 hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                <StoreIcon name="close" size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3 border-b border-[#DEDCD5] px-4 py-2.5 dark:border-white/10">
              <label
                htmlFor="new-message-search"
                className="font-sans text-[14px] font-semibold text-zinc-950 dark:text-white"
              >
                To:
              </label>
              <input
                id="new-message-search"
                type="text"
                autoFocus
                value={newMessageQuery}
                onChange={(e) => setNewMessageQuery(e.target.value)}
                placeholder="Search Classified. threads..."
                className="min-w-0 flex-1 bg-transparent font-sans text-[14px] text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>

            <div className="max-h-[320px] overflow-y-auto py-2">
              {modalFilteredThreads.length === 0 ? (
                <p className="px-4 py-8 text-center font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                  No threads match &ldquo;{newMessageQuery}&rdquo;.
                </p>
              ) : (
                (["general", "shop"] as const).map((sec) => {
                  const sectionThreads = modalFilteredThreads.filter((t) => t.section === sec);
                  if (sectionThreads.length === 0) return null;
                  return (
                    <div key={sec} className="mb-1 last:mb-0">
                      <p className="px-4 pb-1 pt-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 dark:text-neutral-500">
                        {sec === "shop" ? "Shop" : "Studio & Drops"}
                      </p>
                      <ul>
                        {sectionThreads.map((thread) => {
                          const picked = newMessagePick === thread.id;
                          return (
                            <li key={thread.id}>
                              <button
                                type="button"
                                onClick={() => setNewMessagePick(thread.id)}
                                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.06]"
                              >
                                <ThreadAvatar
                                  label={thread.avatarLabel}
                                  sizeClass="h-11 w-11"
                                  textClass="text-[13px]"
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate font-sans text-[14px] font-semibold text-zinc-950 dark:text-white">
                                      {thread.name}
                                    </span>
                                    {thread.verified ? <VerifiedBadge size={13} /> : null}
                                  </span>
                                  <span className="block truncate font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                                    {thread.handle}
                                  </span>
                                </span>
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                    picked
                                      ? "border-[#027559] bg-[#027559] !text-white dark:border-[#03bf93] dark:bg-[#03bf93] dark:!text-black"
                                      : "border-zinc-300 dark:border-white/25"
                                  }`}
                                >
                                  {picked ? <StoreIcon name="check" size={13} /> : null}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })
              )}
            </div>

            <div className="space-y-2.5 border-t border-[#DEDCD5] p-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setNewMessageOpen(false);
                  openThread(newMessagePick, true);
                }}
                className="w-full cursor-pointer rounded-xl !bg-black py-2.5 font-sans text-[14px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
              >
                Chat
              </button>
              <Link
                href="/contact/"
                onClick={() => setNewMessageOpen(false)}
                className="block text-center font-sans text-[12px] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
              >
                Need a real reply? Open Contact form →
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
