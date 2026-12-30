"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { getIsLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { LoginForm } from "@/features/auth/components/login-form";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { storeProducts } from "../data/catalog";
import reelsData from "../data/instagram-reels.json";
import { styleProfiles, type StyleProfile } from "../data/styles";
import { StoreIcon } from "./store-icon";

type InstagramReel = {
  id: string;
  caption?: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  permalink: string;
  views: number;
  likes: number;
  reach: number;
  score?: number;
  timestamp?: string;
};

type LocalComment = {
  id: string;
  text: string;
  createdAt: string;
};

type LocalPost = {
  id: string;
  text: string;
  createdAt: string;
};

type FeedTab = "all" | "reels" | "styles" | "saved";
type FeedSort = "latest" | "trending";

type FeedEntry =
  | { kind: "local"; id: string; timestamp: string; score: number; post: LocalPost }
  | { kind: "reel"; id: string; timestamp: string; score: number; reel: InstagramReel }
  | { kind: "style"; id: string; timestamp: string; score: number; style: StyleProfile };

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatUtcDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

const syncedReels = (reelsData.reels as InstagramReel[]) ?? [];
const syncedDateLabel = formatUtcDate(reelsData.syncedAt);

const FEATURED_STYLE_POSTS: { style: StyleProfile; timestamp: string; score: number }[] = [
  { style: styleProfiles[0], timestamp: "2026-12-03T12:00:00Z", score: 6500 },
  { style: styleProfiles[1], timestamp: "2026-12-01T18:00:00Z", score: 4200 },
  { style: styleProfiles[4], timestamp: "2026-11-28T10:00:00Z", score: 2600 },
].filter((item) => Boolean(item.style));

const SIDEBAR_PIECES = ["core-oversized-tee", "signature-hoodie", "heavyweight-zip-hoodie"]
  .map((id) => storeProducts.find((p) => p.id === id))
  .filter((p): p is NonNullable<typeof p> => Boolean(p));

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(count);
}

// ---------------------------------------------------------------------------
// Deterministic SSR-safe localStorage stores for Likes, Saved, Comments & Notes
// ---------------------------------------------------------------------------
type FeedStoreState = {
  likedIds: string[];
  savedIds: string[];
  comments: Record<string, LocalComment[]>;
  localPosts: LocalPost[];
};

const FEED_STORAGE_KEY = "classified.streetsFeed.v1";
const FEED_EVENT = "classified-streets-feed-change";
const EMPTY_STORE: FeedStoreState = {
  likedIds: [],
  savedIds: [],
  comments: {},
  localPosts: [],
};

let cachedRaw: string | null = null;
let cachedState: FeedStoreState = EMPTY_STORE;

function readFeedStore(): FeedStoreState {
  if (typeof window === "undefined") return EMPTY_STORE;
  try {
    const raw = window.localStorage.getItem(FEED_STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = EMPTY_STORE;
      return EMPTY_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<FeedStoreState>;
    cachedState = {
      likedIds: Array.isArray(parsed.likedIds)
        ? parsed.likedIds.filter((x): x is string => typeof x === "string")
        : [],
      savedIds: Array.isArray(parsed.savedIds)
        ? parsed.savedIds.filter((x): x is string => typeof x === "string")
        : [],
      comments:
        parsed.comments && typeof parsed.comments === "object" && !Array.isArray(parsed.comments)
          ? (parsed.comments as Record<string, LocalComment[]>)
          : {},
      localPosts: Array.isArray(parsed.localPosts) ? parsed.localPosts : [],
    };
    return cachedState;
  } catch {
    return EMPTY_STORE;
  }
}

function writeFeedStore(next: FeedStoreState) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(FEED_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    window.dispatchEvent(new Event(FEED_EVENT));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function subscribeFeedStore(callback: () => void) {
  window.addEventListener(FEED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(FEED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function useStreetsFeedStore() {
  const state = useSyncExternalStore(subscribeFeedStore, readFeedStore, () => EMPTY_STORE);

  const toggleLike = useCallback((id: string) => {
    const cur = readFeedStore();
    const exists = cur.likedIds.includes(id);
    writeFeedStore({
      ...cur,
      likedIds: exists ? cur.likedIds.filter((x) => x !== id) : [...cur.likedIds, id],
    });
  }, []);

  const toggleSave = useCallback((id: string) => {
    const cur = readFeedStore();
    const exists = cur.savedIds.includes(id);
    writeFeedStore({
      ...cur,
      savedIds: exists ? cur.savedIds.filter((x) => x !== id) : [...cur.savedIds, id],
    });
  }, []);

  const addComment = useCallback((postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const cur = readFeedStore();
    const nextComment: LocalComment = {
      id: `${Date.now()}`,
      text: trimmed,
      createdAt: formatUtcDate(new Date().toISOString()),
    };
    writeFeedStore({
      ...cur,
      comments: {
        ...cur.comments,
        [postId]: [...(cur.comments[postId] ?? []), nextComment],
      },
    });
  }, []);

  const addLocalPost = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const cur = readFeedStore();
    const nextPost: LocalPost = {
      id: `local-${Date.now()}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    writeFeedStore({
      ...cur,
      localPosts: [nextPost, ...cur.localPosts],
    });
  }, []);

  const removeLocalPost = useCallback((postId: string) => {
    const cur = readFeedStore();
    writeFeedStore({
      ...cur,
      localPosts: cur.localPosts.filter((p) => p.id !== postId),
      likedIds: cur.likedIds.filter((id) => id !== postId),
      savedIds: cur.savedIds.filter((id) => id !== postId),
    });
  }, []);

  return { state, toggleLike, toggleSave, addComment, addLocalPost, removeLocalPost };
}

// ---------------------------------------------------------------------------
// Cached video blob loader (handles XOR-encoded /reels/*.txt files)
// ---------------------------------------------------------------------------
const blobUrlCache = new Map<string, Promise<string>>();

function getCachedVideoBlobUrl(src: string): Promise<string> {
  const existing = blobUrlCache.get(src);
  if (existing) return existing;

  const promise = fetch(src)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load video: ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      const bytes = new Uint8Array(buf);
      if (src.endsWith(".txt")) {
        for (let i = 0; i < Math.min(64, bytes.length); i++) {
          bytes[i] ^= 0x5a;
        }
      }
      return URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    })
    .catch(() => src);

  blobUrlCache.set(src, promise);
  return promise;
}

// ---------------------------------------------------------------------------
// Compact inline icons tailored for the feed action bar
// ---------------------------------------------------------------------------
function FeedIcon({
  name,
  className = "h-4 w-4",
}: {
  name: "verified" | "comment" | "share" | "bookmark" | "bookmark-filled" | "play" | "pause" | "muted" | "sound";
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {name === "verified" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none" />
          <path d="m8.2 12.2 2.5 2.5 5.1-5.4" stroke="#ffffff" strokeWidth="2.2" />
        </>
      ) : name === "comment" ? (
        <path d="M21 12a8 8 0 0 1-8 8c-1.4 0-2.7-.35-3.85-.96L3 20l1.3-4.65A7.94 7.94 0 0 1 5 12a8 8 0 1 1 16 0Z" />
      ) : name === "share" ? (
        <>
          <path d="M14 5l7 7-7 7" />
          <path d="M21 12H9a6 6 0 0 0-6 6v1" />
        </>
      ) : name === "bookmark" ? (
        <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
      ) : name === "bookmark-filled" ? (
        <path
          d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"
          fill="currentColor"
        />
      ) : name === "play" ? (
        <path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" />
      ) : name === "pause" ? (
        <>
          <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
          <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
        </>
      ) : name === "muted" ? (
        <>
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="m16 9 5 6M21 9l-5 6" />
        </>
      ) : (
        <>
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

function BrandAvatar({ label = "C." }: { label?: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full !bg-black font-serif text-[17px] font-semibold leading-none !text-white ring-2 ring-[#027559]/40 dark:!bg-white dark:!text-black dark:ring-[#03bf93]/50">
      {label}
    </span>
  );
}

function PostActionBar({
  postId,
  baseLikes,
  liked,
  comments,
  shareUrl,
  onToggleLike,
  onAddComment,
}: {
  postId: string;
  baseLikes: number;
  liked: boolean;
  comments: LocalComment[];
  shareUrl: string;
  onToggleLike: () => void;
  onAddComment: (text: string) => void;
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const fullUrl =
      shareUrl.startsWith("http") || typeof window === "undefined"
        ? shareUrl
        : `${window.location.origin}${shareUrl}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(fullUrl).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      });
    }
  };

  const handleCommentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onAddComment(draft);
    setDraft("");
  };

  const likeTotal = baseLikes + (liked ? 1 : 0);

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[12px] text-zinc-500 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#027559] !text-white dark:bg-[#03bf93] dark:!text-[#051410]">
            <StoreIcon name="heart" size={10} />
          </span>
          <span>{formatCompactCount(likeTotal)}</span>
        </span>
        {comments.length > 0 ? (
          <button
            type="button"
            onClick={() => setCommentsOpen((prev) => !prev)}
            className="cursor-pointer hover:underline tabular-nums"
          >
            {comments.length} {comments.length === 1 ? "note" : "notes"}
          </button>
        ) : null}
      </div>

      <div className="mx-4 grid grid-cols-3 border-t border-zinc-200 py-1 dark:border-white/10">
        <button
          type="button"
          aria-pressed={liked}
          onClick={onToggleLike}
          className={`flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg font-sans text-[12.5px] font-semibold transition-colors hover:bg-zinc-100 dark:hover:bg-white/[0.06] ${
            liked
              ? "text-[#027559] dark:text-[#03bf93]"
              : "text-zinc-600 dark:text-neutral-300"
          }`}
        >
          <StoreIcon name="heart" size={15} />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          aria-expanded={commentsOpen}
          onClick={() => setCommentsOpen((prev) => !prev)}
          className="flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg font-sans text-[12.5px] font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
        >
          <FeedIcon name="comment" className="h-[15px] w-[15px]" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg font-sans text-[12.5px] font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
        >
          {copied ? (
            <>
              <StoreIcon name="check" size={14} className="text-[#027559] dark:text-[#03bf93]" />
              <span className="text-[#027559] dark:text-[#03bf93]">Copied</span>
            </>
          ) : (
            <>
              <FeedIcon name="share" className="h-[15px] w-[15px]" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      {commentsOpen ? (
        <div className="border-t border-zinc-200 px-4 py-3 dark:border-white/10">
          {comments.length > 0 ? (
            <ul className="mb-3 space-y-2">
              {comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-xl bg-zinc-100 px-3 py-2 text-[12.5px] dark:bg-white/[0.06]"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-zinc-950 dark:text-white">You</span>
                    <span className="font-mono text-[9.5px] text-zinc-500 dark:text-neutral-400">
                      {comment.createdAt}
                    </span>
                  </div>
                  <p className="mt-0.5 text-zinc-700 dark:text-neutral-200">{comment.text}</p>
                </li>
              ))}
            </ul>
          ) : null}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <label htmlFor={`comment-${postId}`} className="sr-only">
              Write a local comment
            </label>
            <input
              id={`comment-${postId}`}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a note (saved locally in browser)..."
              className="h-9 min-w-0 flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-[12.5px] text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="h-9 cursor-pointer rounded-full !bg-black px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] !text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40 dark:!bg-white dark:!text-black"
            >
              Post
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------------------
// Inline Facebook-style Reel Post Card
// ---------------------------------------------------------------------------
function ReelFeedCard({
  reel,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
}: {
  reel: InstagramReel;
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const loadedRef = useRef(false);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.55 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || loadedRef.current || !reel.mediaUrl) return;
    loadedRef.current = true;
    let cancelled = false;
    void getCachedVideoBlobUrl(reel.mediaUrl).then((url) => {
      if (!cancelled) setResolvedSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [inView, reel.mediaUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;
    video.muted = muted;
    video.playsInline = true;
    if (inView && !pausedByUser) {
      video.play().catch(() => {
        // Ignore autoplay restrictions
      });
    } else if (!video.paused) {
      video.pause();
    }
  }, [resolvedSrc, inView, pausedByUser, muted]);

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#141414]">
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandAvatar />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-sans text-[14px] font-bold text-zinc-950 dark:text-white">
                Classified.
              </span>
              <FeedIcon
                name="verified"
                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-zinc-600 dark:bg-white/10 dark:text-neutral-300">
                Reel
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-neutral-400">
              {formatUtcDate(reel.timestamp)} · {formatCompactCount(reel.views)} views ·{" "}
              {formatCompactCount(reel.reach)} reach
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? "Remove post from Saved" : "Save post"}
            onClick={onToggleSave}
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-zinc-100 dark:hover:bg-white/10 ${
              saved
                ? "text-[#027559] dark:text-[#03bf93]"
                : "text-zinc-500 dark:text-neutral-400"
            }`}
          >
            <FeedIcon name={saved ? "bookmark-filled" : "bookmark"} className="h-4 w-4" />
          </button>
          <a
            href={reel.permalink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open reel on Instagram"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <StoreIcon name="instagram" size={15} />
          </a>
        </div>
      </div>

      {/* Caption */}
      {reel.caption ? (
        <p className="px-4 pb-3 pt-3 font-sans text-[14.5px] leading-relaxed text-zinc-900 dark:text-zinc-100">
          {reel.caption}
        </p>
      ) : null}

      {/* Full-width dark reel stage */}
      <div
        ref={stageRef}
        className="relative flex w-full items-center justify-center overflow-hidden !bg-[#0a0a0a]"
      >
        <div className="relative aspect-[9/16] max-h-[540px] w-full max-w-[340px] overflow-hidden bg-zinc-950 sm:max-w-[360px]">
          {reel.thumbnailUrl ? (
            <img
              src={reel.thumbnailUrl}
              alt={reel.caption || "Classified street reel"}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          ) : null}

          {resolvedSrc ? (
            <video
              ref={videoRef}
              src={resolvedSrc}
              poster={reel.thumbnailUrl}
              autoPlay
              muted={muted}
              loop
              playsInline
              controlsList="nodownload"
              disablePictureInPicture
              preload="none"
              onClick={() => setPausedByUser((prev) => !prev)}
              className="absolute inset-0 h-full w-full cursor-pointer object-cover object-center"
            />
          ) : null}

          {/* Media controls */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              aria-label={pausedByUser ? "Play video" : "Pause video"}
              onClick={() => setPausedByUser((prev) => !prev)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full !bg-black/70 !text-white backdrop-blur-sm transition-colors hover:!bg-black"
            >
              <FeedIcon name={pausedByUser ? "play" : "pause"} className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={muted ? "Unmute video" : "Mute video"}
              onClick={() => setMuted((prev) => !prev)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full !bg-black/70 !text-white backdrop-blur-sm transition-colors hover:!bg-black"
            >
              <FeedIcon name={muted ? "muted" : "sound"} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <PostActionBar
        postId={reel.id}
        baseLikes={reel.likes}
        liked={liked}
        comments={comments}
        shareUrl={reel.permalink}
        onToggleLike={onToggleLike}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Style Spotlight Feed Card (Facebook Link-Preview Style)
// ---------------------------------------------------------------------------
function StyleFeedCard({
  style,
  timestamp,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
}: {
  style: StyleProfile;
  timestamp: string;
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string) => void;
}) {
  const postId = `style-${style.id}`;
  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#141414]">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandAvatar />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-sans text-[14px] font-bold text-zinc-950 dark:text-white">
                Classified.
              </span>
              <FeedIcon
                name="verified"
                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <span className="rounded bg-[#027559]/10 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#027559] dark:bg-[#03bf93]/15 dark:text-[#03bf93]">
                Style Drop
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-neutral-400">
              {formatUtcDate(timestamp)} · {style.code} · {style.statusLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? "Remove post from Saved" : "Save post"}
          onClick={onToggleSave}
          className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-zinc-100 dark:hover:bg-white/10 ${
            saved ? "text-[#027559] dark:text-[#03bf93]" : "text-zinc-500 dark:text-neutral-400"
          }`}
        >
          <FeedIcon name={saved ? "bookmark-filled" : "bookmark"} className="h-4 w-4" />
        </button>
      </div>

      <p className="px-4 pb-3 pt-3 font-sans text-[14.5px] leading-relaxed text-zinc-900 dark:text-zinc-100">
        <span className="italic text-[#027559] dark:text-[#03bf93]">
          &ldquo;{style.tagline}&rdquo;
        </span>{" "}
        — {style.synopsis}
      </p>

      <Link
        href={`/drops/styles/${style.id}/`}
        className="group/preview block overflow-hidden border-y border-zinc-200 dark:border-white/10"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
          <Image
            src={style.backdrop}
            alt={style.backdropAlt}
            fill
            unoptimized
            sizes="(max-width: 767px) 100vw, 680px"
            className={`object-cover transition-transform duration-500 group-hover/preview:scale-[1.03] motion-reduce:transition-none ${
              style.backdropPosition ?? "object-center"
            }`}
          />
        </div>
        <div className="flex items-center justify-between gap-4 bg-zinc-50 px-4 py-3 dark:bg-[#1a1a1a]">
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
              Launchpad · {style.batchLabel}
            </p>
            <p className="truncate font-serif text-[1.4rem] font-medium leading-tight text-zinc-950 dark:text-white">
              {style.title}
            </p>
            <p className="mt-0.5 truncate font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
              {style.genres.join(" · ")} · {style.fabricWeight}
            </p>
          </div>
          <span className="shrink-0 rounded-full !bg-black px-4 py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] !text-white transition-colors group-hover/preview:!bg-zinc-800 dark:!bg-white dark:!text-black">
            Open →
          </span>
        </div>
      </Link>

      <PostActionBar
        postId={postId}
        baseLikes={0}
        liked={liked}
        comments={comments}
        shareUrl={`/drops/styles/${style.id}/`}
        onToggleLike={onToggleLike}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Local Note Post Card (created via feed composer, stored in browser only)
// ---------------------------------------------------------------------------
function LocalPostCard({
  post,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDelete,
}: {
  post: LocalPost;
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string) => void;
  onDelete: () => void;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#141414]">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#027559] font-sans text-xs font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-[#051410]">
            You
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-[14px] font-bold text-zinc-950 dark:text-white">
                Guest Draft
              </span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-zinc-600 dark:bg-white/10 dark:text-neutral-300">
                Local Only
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-neutral-400">
              {formatUtcDate(post.createdAt)} · Saved in this browser
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? "Unsave post" : "Save post"}
            onClick={onToggleSave}
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 ${
              saved ? "text-[#027559] dark:text-[#03bf93]" : "text-zinc-500 dark:text-neutral-400"
            }`}
          >
            <FeedIcon name={saved ? "bookmark-filled" : "bookmark"} className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete local note"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <StoreIcon name="trash" size={14} />
          </button>
        </div>
      </div>

      <p className="px-4 py-3.5 font-sans text-[14.5px] leading-relaxed text-zinc-900 dark:text-zinc-100">
        {post.text}
      </p>

      <PostActionBar
        postId={post.id}
        baseLikes={0}
        liked={liked}
        comments={comments}
        shareUrl="/streets/"
        onToggleLike={onToggleLike}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Main Facebook-style Street News Feed Page (/streets/)
// ---------------------------------------------------------------------------
export function StreetsPage() {
  const currency = useCurrency();
  const isLoggedIn = useSyncExternalStore(subscribeAuth, getIsLoggedIn, () => false);
  const { state, toggleLike, toggleSave, addComment, addLocalPost, removeLocalPost } =
    useStreetsFeedStore();
  const [tab, setTab] = useState<FeedTab>("all");
  const [sortBy, setSortBy] = useState<FeedSort>("latest");
  const [composerText, setComposerText] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const feedScrollRef = useRef<HTMLElement>(null);

  const requireLogin = useCallback(
    (action: () => void) => {
      if (!isLoggedIn) {
        setLoginPromptOpen(true);
        return;
      }
      action();
    },
    [isLoggedIn],
  );

  useEffect(() => {
    if (!loginPromptOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (document.querySelector('[data-nested-auth-modal="true"]')) return;
        setLoginPromptOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [loginPromptOpen]);

  const scrollFeedToTop = () => {
    feedScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalViews = useMemo(
    () => syncedReels.reduce((sum, r) => sum + r.views, 0),
    [],
  );
  const totalLikes = useMemo(
    () => syncedReels.reduce((sum, r) => sum + r.likes, 0),
    [],
  );

  const feedEntries = useMemo<FeedEntry[]>(() => {
    const entries: FeedEntry[] = [
      ...state.localPosts.map((post) => ({
        kind: "local" as const,
        id: post.id,
        timestamp: post.createdAt,
        score: Number.MAX_SAFE_INTEGER,
        post,
      })),
      ...syncedReels.map((reel) => ({
        kind: "reel" as const,
        id: reel.id,
        timestamp: reel.timestamp ?? "",
        score: reel.score ?? reel.views,
        reel,
      })),
      ...FEATURED_STYLE_POSTS.map(({ style, timestamp, score }) => ({
        kind: "style" as const,
        id: `style-${style.id}`,
        timestamp,
        score,
        style,
      })),
    ];

    const filtered = entries.filter((entry) => {
      if (tab === "reels") return entry.kind === "reel";
      if (tab === "styles") return entry.kind === "style";
      if (tab === "saved") return state.savedIds.includes(entry.id);
      return true;
    });

    return filtered.sort((a, b) => {
      if (a.kind === "local" && b.kind !== "local") return -1;
      if (b.kind === "local" && a.kind !== "local") return 1;
      if (sortBy === "trending") return b.score - a.score;
      return b.timestamp.localeCompare(a.timestamp);
    });
  }, [sortBy, state.localPosts, state.savedIds, tab]);

  const handleComposerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoggedIn) {
      setLoginPromptOpen(true);
      return;
    }
    if (!composerText.trim()) return;
    addLocalPost(composerText);
    setComposerText("");
    setComposerOpen(false);
    setTab("all");
    scrollFeedToTop();
  };

  return (
    <div className="streets-desktop-shell min-h-[calc(100dvh-72px)] w-full bg-[#f4f4f5] pb-16 pt-4 dark:bg-[#080808] sm:pt-6 lg:min-h-0 lg:pb-0 lg:pt-0">
      <div className="grid w-full gap-6 px-3 sm:px-6 lg:h-full lg:grid-cols-[240px_minmax(0,1fr)_250px] lg:items-stretch lg:gap-0 xl:grid-cols-[280px_minmax(0,1fr)_290px] xl:px-14">
        {/* LEFT FIXED SIDEBAR (Facebook-style nav rail) */}
        <aside className="hidden lg:block lg:h-full lg:overflow-y-auto scrollbar-hide lg:py-6">
          <div className="space-y-5">
            {/* Intro profile card (glassmorphism) */}
            <div className="group/nitro relative h-[196px] w-full overflow-hidden rounded-2xl border border-zinc-900/15 bg-zinc-900 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/10 dark:border-white/15 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.75)]">
              <Image
                src="/images/campaign-dhaka.webp"
                alt="Classified. Street Dhaka campaign banner"
                fill
                unoptimized
                sizes="290px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover/nitro:scale-[1.06] motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />

              {/* Seamless progressive blur glass fade (no hard seam) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] backdrop-blur-xl backdrop-saturate-150"
                style={{
                  WebkitMaskImage: "linear-gradient(to top, black 42%, transparent 100%)",
                  maskImage: "linear-gradient(to top, black 42%, transparent 100%)",
                }}
              />

              {/* Name & handle */}
              <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-3.5">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-sans text-[15.5px] font-bold tracking-[-0.015em] !text-white">
                    Classified. Street
                  </p>
                  <FeedIcon
                    name="verified"
                    className="h-4 w-4 shrink-0 text-[#03bf93]"
                  />
                </div>
                <p className="mt-0.5 truncate font-mono text-[10.5px] !text-white/75">
                  @wearclassified
                </p>
              </div>
            </div>

            {/* Feed menu */}
            <nav aria-label="Feed filters" className="space-y-1">
              {(
                [
                  { id: "all", label: "News Feed", count: syncedReels.length + FEATURED_STYLE_POSTS.length + state.localPosts.length },
                  { id: "reels", label: "Reels", count: syncedReels.length },
                  { id: "styles", label: "Style Drops", count: FEATURED_STYLE_POSTS.length },
                  { id: "saved", label: "Saved", count: isLoggedIn ? state.savedIds.length : 0 },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (item.id === "saved" && !isLoggedIn) {
                        setLoginPromptOpen(true);
                        return;
                      }
                      setTab(item.id);
                      scrollFeedToTop();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left font-sans text-[13.5px] font-semibold transition-colors ${
                      active
                        ? "bg-white text-[#027559] shadow-sm dark:bg-[#1a1a1a] dark:text-[#03bf93]"
                        : "text-zinc-700 hover:bg-white/70 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] tabular-nums opacity-70">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Sort switcher */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-[#141414]">
              <p className="px-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                Sort Feed
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {(["latest", "trending"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={sortBy === option}
                    onClick={() => {
                      setSortBy(option);
                      scrollFeedToTop();
                    }}
                    className={`min-h-8 cursor-pointer rounded-lg font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                      sortBy === option
                        ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-neutral-400 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Shortcuts */}
            <div className="border-t border-zinc-200 pt-4 dark:border-white/10">
              <p className="px-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-500">
                Shortcuts
              </p>
              <ul className="mt-2 space-y-1 text-[13px] font-medium text-zinc-700 dark:text-neutral-300">
                {[
                  { label: "Shop All Pieces", href: "/shop/" },
                  { label: "Latest Styles", href: "/drops/latest/" },
                  { label: "Seasonal Editions", href: "/editions/seasonal/" },
                  { label: "Underground Culture", href: "/underground/culture/" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="block rounded-lg px-2 py-1.5 transition-colors hover:bg-white hover:text-[#027559] dark:hover:bg-white/[0.05] dark:hover:text-[#03bf93]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        {/* CENTER NEWS FEED STREAM (full middle track is scrollable on desktop) */}
        <section
          ref={feedScrollRef}
          aria-label="Street news feed"
          className="scrollbar-hide min-w-0 lg:h-full lg:w-full lg:overflow-y-auto lg:overscroll-contain lg:px-8 lg:pb-12 lg:pt-6 xl:px-10"
        >
          <div className="mx-auto w-full max-w-[680px] space-y-4">
          {/* Mobile / Tablet header + filter pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
            <h1 className="font-serif text-[2rem] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Street.
            </h1>
            <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 dark:border-white/12 dark:bg-[#141414]">
              {(["latest", "trending"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={sortBy === option}
                  onClick={() => setSortBy(option)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                    sortBy === option
                      ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                      : "text-zinc-600 dark:text-neutral-400"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {(
              [
                { id: "all", label: "News Feed" },
                { id: "reels", label: "Reels" },
                { id: "styles", label: "Style Drops" },
                { id: "saved", label: isLoggedIn ? `Saved (${state.savedIds.length})` : "Saved" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={tab === item.id}
                onClick={() => {
                  if (item.id === "saved" && !isLoggedIn) {
                    setLoginPromptOpen(true);
                    return;
                  }
                  setTab(item.id);
                }}
                className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                  tab === item.id
                    ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                    : "border border-zinc-200 bg-white text-zinc-700 dark:border-white/12 dark:bg-[#141414] dark:text-neutral-300"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Horizontal Stories Tray (Facebook Stories look) */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-[#141414]">
            <div className="scrollbar-hide flex gap-2.5 overflow-x-auto">
              {styleProfiles.map((style) => (
                <Link
                  key={style.id}
                  href={`/drops/styles/${style.id}/`}
                  className="group/story relative aspect-[9/15] w-[96px] shrink-0 overflow-hidden rounded-xl bg-zinc-900 sm:w-[108px]"
                >
                  <Image
                    src={style.poster}
                    alt={style.posterAlt}
                    fill
                    unoptimized
                    sizes="108px"
                    className={`object-cover transition-transform duration-300 group-hover/story:scale-[1.06] motion-reduce:transition-none ${
                      style.posterPosition ?? "object-top"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25"
                  />
                  <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full !bg-black font-mono text-[8.5px] font-bold !text-[#03bf93] ring-2 ring-[#03bf93]">
                    {style.code.replace("ST-", "")}
                  </span>
                  <span className="absolute inset-x-2 bottom-2 line-clamp-2 font-sans text-[11px] font-semibold leading-tight !text-white">
                    {style.title.replace(/\.$/, "")}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Feed Composer Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-[#141414]">
            {!composerOpen ? (
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#027559] font-sans text-xs font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-[#051410]">
                  You
                </span>
                <button
                  type="button"
                  onClick={() => requireLogin(() => setComposerOpen(true))}
                  className="h-10 min-w-0 flex-1 cursor-pointer rounded-full bg-zinc-100 px-4 text-left font-sans text-[13.5px] text-zinc-500 transition-colors hover:bg-zinc-200/80 dark:bg-white/[0.06] dark:text-neutral-400 dark:hover:bg-white/[0.1]"
                >
                  Drop a note on Classified. Street...
                </button>
              </div>
            ) : (
              <form onSubmit={handleComposerSubmit} className="space-y-3">
                <label htmlFor="street-composer" className="sr-only">
                  Write a local feed note
                </label>
                <textarea
                  id="street-composer"
                  rows={3}
                  autoFocus
                  value={composerText}
                  onChange={(event) => setComposerText(event.target.value)}
                  placeholder="Share a style note or fit check (saved locally in your browser preview)..."
                  className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-sans text-[14px] text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-500">
                    Local browser preview only
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setComposerOpen(false);
                        setComposerText("");
                      }}
                      className="h-9 cursor-pointer rounded-full border border-zinc-300 px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-700 dark:border-white/15 dark:text-neutral-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!composerText.trim()}
                      className="h-9 cursor-pointer rounded-full !bg-black px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] !text-white disabled:cursor-not-allowed disabled:opacity-40 dark:!bg-white dark:!text-black"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="mt-3 grid grid-cols-3 border-t border-zinc-200 pt-2.5 text-[12px] font-semibold text-zinc-600 dark:border-white/10 dark:text-neutral-300">
              <button
                type="button"
                onClick={() => setTab("reels")}
                className="flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
              >
                <StoreIcon name="instagram" size={14} className="text-[#027559] dark:text-[#03bf93]" />
                <span>Reels</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("styles")}
                className="flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
              >
                <StoreIcon name="sparkles" size={14} className="text-[#027559] dark:text-[#03bf93]" />
                <span>Style Drops</span>
              </button>
              <a
                href="https://www.instagram.com/wearclassified/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-8 items-center justify-center gap-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
              >
                <StoreIcon name="arrow-up-right" size={14} className="text-[#027559] dark:text-[#03bf93]" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          {/* Posts Stream */}
          {feedEntries.length > 0 ? (
            <div className="space-y-4">
              {feedEntries.map((entry) => {
                if (entry.kind === "local") {
                  return (
                    <LocalPostCard
                      key={entry.id}
                      post={entry.post}
                      liked={state.likedIds.includes(entry.id)}
                      saved={state.savedIds.includes(entry.id)}
                      comments={state.comments[entry.id] ?? []}
                      onToggleLike={() => requireLogin(() => toggleLike(entry.id))}
                      onToggleSave={() => requireLogin(() => toggleSave(entry.id))}
                      onAddComment={(text) => requireLogin(() => addComment(entry.id, text))}
                      onDelete={() => requireLogin(() => removeLocalPost(entry.id))}
                    />
                  );
                }
                if (entry.kind === "style") {
                  return (
                    <StyleFeedCard
                      key={entry.id}
                      style={entry.style}
                      timestamp={entry.timestamp}
                      liked={state.likedIds.includes(entry.id)}
                      saved={state.savedIds.includes(entry.id)}
                      comments={state.comments[entry.id] ?? []}
                      onToggleLike={() => requireLogin(() => toggleLike(entry.id))}
                      onToggleSave={() => requireLogin(() => toggleSave(entry.id))}
                      onAddComment={(text) => requireLogin(() => addComment(entry.id, text))}
                    />
                  );
                }
                return (
                  <ReelFeedCard
                    key={entry.id}
                    reel={entry.reel}
                    liked={state.likedIds.includes(entry.id)}
                    saved={state.savedIds.includes(entry.id)}
                    comments={state.comments[entry.id] ?? []}
                    onToggleLike={() => requireLogin(() => toggleLike(entry.id))}
                    onToggleSave={() => requireLogin(() => toggleSave(entry.id))}
                    onAddComment={(text) => requireLogin(() => addComment(entry.id, text))}
                  />
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-[#141414]">
              <p className="font-serif text-[1.6rem] text-zinc-950 dark:text-white">
                Nothing saved here yet.
              </p>
              <p className="mt-1.5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
                Tap the bookmark icon on any reel or style drop post to keep it in your Saved tab.
              </p>
              <button
                type="button"
                onClick={() => setTab("all")}
                className="mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full !bg-black px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] !text-white dark:!bg-white dark:!text-black"
              >
                Back to News Feed
              </button>
            </div>
          )}
          </div>
        </section>

        {/* RIGHT FIXED SIDEBAR (Stats, Now Showing Styles, Featured Pieces) */}
        <aside className="hidden lg:block lg:h-full lg:overflow-y-auto scrollbar-hide lg:py-6">
          <div className="space-y-5">
            {/* Real synced feed snapshot */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-[#141414]">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                Feed Snapshot
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="font-serif text-[1.45rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                    {syncedReels.length}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                    Reels
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[1.45rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                    {formatCompactCount(totalViews)}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                    Views
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[1.45rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                    {formatCompactCount(totalLikes)}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                    Likes
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-zinc-100 pt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400 dark:border-white/8 dark:text-neutral-500">
                Synced {syncedDateLabel}
              </p>
            </div>

            {/* Active Styles */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-[#141414]">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                  Now Showing
                </p>
                <Link
                  href="/drops/latest/"
                  className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#027559] hover:opacity-80 dark:text-[#03bf93]"
                >
                  All →
                </Link>
              </div>
              <ul className="mt-3 space-y-2.5">
                {styleProfiles.slice(0, 3).map((style) => (
                  <li key={style.id}>
                    <Link
                      href={`/drops/styles/${style.id}/`}
                      className="group/side flex items-center gap-3 rounded-xl p-1 -m-1 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                    >
                      <div className="relative aspect-[2/3] w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                        <Image
                          src={style.poster}
                          alt={style.posterAlt}
                          fill
                          unoptimized
                          sizes="40px"
                          className={`object-cover ${style.posterPosition ?? "object-top"}`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-[1.05rem] font-medium leading-tight text-zinc-950 transition-colors group-hover/side:text-[#027559] dark:text-white dark:group-hover/side:text-[#03bf93]">
                          {style.title}
                        </p>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                          {style.code} · {style.statusLabel}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Featured Pieces */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-[#141414]">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                  Featured Pieces
                </p>
                <Link
                  href="/shop/"
                  className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#027559] hover:opacity-80 dark:text-[#03bf93]"
                >
                  Store →
                </Link>
              </div>
              <ul className="mt-3 space-y-2.5">
                {SIDEBAR_PIECES.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/product/${product.id}/`}
                      className="group/prod flex items-center gap-3 rounded-xl p-1 -m-1 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                    >
                      <div className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          unoptimized
                          sizes="40px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-sans text-[12.5px] font-medium text-zinc-950 transition-colors group-hover/prod:text-[#027559] dark:text-white dark:group-hover/prod:text-[#03bf93]">
                          {product.name}
                        </p>
                        <p className="font-sans text-[11.5px] text-zinc-500 tabular-nums dark:text-neutral-400">
                          {formatCurrencyPrice(product.price ?? 0, currency)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {loginPromptOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Classified"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLoginPromptOpen(false);
            }
          }}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
        >
          <div className="flex w-full max-w-md flex-col items-center gap-3">
            <p className="text-center font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/90">
              Sign in required · Street interactions
            </p>
            <div className="relative w-full">
              <button
                type="button"
                aria-label="Close login dialog"
                onClick={() => setLoginPromptOpen(false)}
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DEDCD5] bg-white/95 text-zinc-700 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:bg-[#1a1a1a] dark:text-zinc-200 dark:hover:border-[#03bf93] dark:hover:text-white"
              >
                <StoreIcon name="close" size={16} />
              </button>
              <LoginForm onLoginSuccess={() => setLoginPromptOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
