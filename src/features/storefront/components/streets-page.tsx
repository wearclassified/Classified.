"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { getIsLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { LoginForm } from "@/features/auth/components/login-form";
import {
  EMPTY_PROFILE_AVATAR,
  readProfileAvatarSnapshot,
  subscribeProfileAvatar,
} from "@/features/auth/profile-avatar";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { storeProducts } from "../data/catalog";
import feedData from "../data/instagram-feed.json";
import { styleProfiles, type StyleProfile } from "../data/styles";
import {
  CommentModalComposer,
  ComposerGifBadge,
  ComposerPhotoIcon,
  ComposerSmileIcon,
  PHOTO_ACCEPT,
  prepareCommentPhoto,
  type CommentPickerMode,
  type LocalCommentMedia,
} from "./comment-composer";
import { StoreIcon } from "./store-icon";

type InstagramCommentReply = {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  likesCount: number;
};

type InstagramComment = {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  likesCount: number;
  replies?: InstagramCommentReply[];
};

function getInstagramProfileUrl(username: string): string {
  const clean = username.trim().replace(/^@+/, "");
  return `https://www.instagram.com/${encodeURIComponent(clean)}/`;
}

type InstagramCarouselChild = {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  thumbnailUrl?: string;
};

type InstagramPost = {
  id: string;
  mediaType: "IMAGE" | "CAROUSEL_ALBUM" | "VIDEO" | "REELS";
  caption: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  children?: InstagramCarouselChild[];
  permalink: string;
  likesCount: number;
  commentsCount: number;
  views: number;
  reach: number;
  timestamp: string;
  comments: InstagramComment[];
};

type LocalComment = {
  id: string;
  text: string;
  media?: LocalCommentMedia;
  createdAt: string;
};

type LocalPost = {
  id: string;
  text: string;
  createdAt: string;
};

type FeedTab = "all" | "posts" | "reels" | "styles" | "saved";
type FeedSort = "latest" | "trending";

type FeedEntry =
  | { kind: "local"; id: string; timestamp: string; score: number; post: LocalPost }
  | { kind: "ig-post"; id: string; timestamp: string; score: number; post: InstagramPost }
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

const syncedPosts = ((feedData.posts as InstagramPost[]) ?? []).filter(
  (p) => Boolean(p.mediaUrl || p.thumbnailUrl),
);
const syncedUsername = feedData.username || "wearclassified";
const syncedProfilePicUrl =
  typeof (feedData as { profilePictureUrl?: unknown }).profilePictureUrl === "string"
    ? ((feedData as { profilePictureUrl?: string }).profilePictureUrl ?? "")
    : "";
const syncedDateLabel = formatUtcDate(feedData.syncedAt);

const COMMENTER_AVATAR_TONES = [
  "bg-zinc-900 !text-white dark:bg-zinc-800 dark:!text-white",
  "bg-zinc-200 !text-zinc-900 dark:bg-white/15 dark:!text-white",
  "bg-[#027559]/15 !text-[#027559] dark:bg-[#03bf93]/20 dark:!text-[#03bf93]",
  "bg-stone-200 !text-stone-900 dark:bg-stone-700/60 dark:!text-stone-100",
  "bg-neutral-800 !text-neutral-100 dark:bg-neutral-200 dark:!text-neutral-950",
] as const;

function getCommentAvatarTone(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash * 31 + username.charCodeAt(i)) >>> 0;
  }
  return COMMENTER_AVATAR_TONES[hash % COMMENTER_AVATAR_TONES.length];
}
const syncedImagePostsCount = syncedPosts.filter(
  (p) => p.mediaType === "IMAGE" || p.mediaType === "CAROUSEL_ALBUM",
).length;
const syncedReelsCount = syncedPosts.filter(
  (p) => p.mediaType === "REELS" || p.mediaType === "VIDEO",
).length;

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

function writeFeedStore(next: FeedStoreState): boolean {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(FEED_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    window.dispatchEvent(new Event(FEED_EVENT));
    return true;
  } catch {
    return false;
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

  const addComment = useCallback(
    (postId: string, text: string, media?: LocalCommentMedia): boolean => {
      const trimmed = text.trim();
      if (!trimmed && !media) return false;
      const cur = readFeedStore();
      const nextComment: LocalComment = {
        id: `${Date.now()}`,
        text: trimmed,
        ...(media ? { media } : {}),
        createdAt: formatUtcDate(new Date().toISOString()),
      };
      return writeFeedStore({
        ...cur,
        comments: {
          ...cur.comments,
          [postId]: [...(cur.comments[postId] ?? []), nextComment],
        },
      });
    },
    [],
  );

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
  name:
    | "verified"
    | "comment"
    | "share"
    | "heart"
    | "heart-filled"
    | "bookmark"
    | "bookmark-filled"
    | "play"
    | "pause"
    | "muted"
    | "sound";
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
      ) : name === "heart" ? (
        <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z" />
      ) : name === "heart-filled" ? (
        <path
          d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938Z"
          fill="currentColor"
          stroke="none"
        />
      ) : name === "comment" ? (
        <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" />
      ) : name === "share" ? (
        <>
          <line x1="22" y1="3" x2="9.218" y2="10.083" />
          <polygon points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" />
        </>
      ) : name === "bookmark" ? (
        <path d="M20 21l-8-7.5L4 21V3h16v18Z" />
      ) : name === "bookmark-filled" ? (
        <path d="M20 21l-8-7.5L4 21V3h16v18Z" fill="currentColor" />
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

function BrandAvatar({
  label = "C.",
  sizeClass = "h-8 w-8",
  textClass = "text-[13px]",
}: {
  label?: string;
  sizeClass?: string;
  textClass?: string;
}) {
  return (
    <span className="inline-flex shrink-0 rounded-full bg-gradient-to-tr from-[#027559] via-[#03bf93] to-zinc-900 p-[2px] dark:to-white">
      <span
        className={`relative flex items-center justify-center overflow-hidden rounded-full border-2 border-white !bg-black font-serif font-semibold italic leading-none !text-white dark:border-[#080808] dark:!bg-[#141414] ${sizeClass} ${textClass}`}
      >
        {syncedProfilePicUrl ? (
          <Image
            src={syncedProfilePicUrl}
            alt={`@${syncedUsername}`}
            fill
            unoptimized
            sizes="40px"
            className="object-cover"
          />
        ) : (
          label
        )}
      </span>
    </span>
  );
}

function IgCaption({
  handle,
  text,
  prefixItalic,
  hideHandle = false,
}: {
  handle: string;
  text: string;
  prefixItalic?: string;
  hideHandle?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 130;
  const shown = !expanded && isLong ? `${text.slice(0, 128).trimEnd()}…` : text;

  return (
    <p className="font-sans text-[13.5px] leading-[1.5] text-zinc-900 dark:text-zinc-100">
      {!hideHandle ? (
        <span className="mr-1.5 font-semibold text-zinc-950 dark:text-white">{handle}</span>
      ) : null}
      {prefixItalic ? (
        <span className="italic text-[#027559] dark:text-[#03bf93]">
          &ldquo;{prefixItalic}&rdquo;{" "}
        </span>
      ) : null}
      <span>{shown}</span>
      {isLong && !expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="ml-1 cursor-pointer font-sans text-[13.5px] font-normal text-zinc-400 hover:text-zinc-600 dark:text-neutral-500 dark:hover:text-neutral-300"
        >
          more
        </button>
      ) : null}
    </p>
  );
}

type ModalMediaPreview =
  | { kind: "photo"; slides: InstagramCarouselChild[]; alt: string; initialIndex?: number }
  | { kind: "reel"; videoSrc: string; posterSrc?: string; alt: string }
  | {
      kind: "style";
      backdrop: string;
      backdropAlt: string;
      code: string;
      title: string;
      href: string;
    }
  | { kind: "note"; text: string };

function subscribeDesktopLg(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopLgSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(min-width: 1024px)").matches;
}

function ModalMediaStage({
  media,
  liked,
  onToggleLike,
  variant = "modal",
}: {
  media: ModalMediaPreview;
  liked: boolean;
  onToggleLike: () => void;
  variant?: "modal" | "mobile" | "reels";
}) {
  const [slideIndex, setSlideIndex] = useState(
    media.kind === "photo" ? (media.initialIndex ?? 0) : 0,
  );
  const [heartBurst, setHeartBurst] = useState(false);
  const [muted, setMuted] = useState(true);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [resolvedReelSrc, setResolvedReelSrc] = useState<string | undefined>(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);

  const mediaKind = media.kind;
  const reelVideoSrc = media.kind === "reel" ? media.videoSrc : "";

  useEffect(() => {
    if (mediaKind !== "reel" || !reelVideoSrc) return;
    if (!reelVideoSrc.endsWith(".txt")) {
      const frame = window.requestAnimationFrame(() => setResolvedReelSrc(reelVideoSrc));
      return () => window.cancelAnimationFrame(frame);
    }
    let cancelled = false;
    void getCachedVideoBlobUrl(reelVideoSrc).then((url) => {
      if (!cancelled) setResolvedReelSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [mediaKind, reelVideoSrc]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedReelSrc) return;
    video.muted = muted;
    video.playsInline = true;
    if (!pausedByUser) {
      video.play().catch(() => {
        // Ignore autoplay restrictions
      });
    } else if (!video.paused) {
      video.pause();
    }
  }, [resolvedReelSrc, muted, pausedByUser]);

  const handleDoubleClick = () => {
    if (!liked) onToggleLike();
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };

  if (media.kind === "photo") {
    const count = media.slides.length;
    const safeIndex = count > 0 ? Math.min(slideIndex, count - 1) : 0;
    const active = media.slides[safeIndex];
    return (
      <div
        onDoubleClick={handleDoubleClick}
        className={`relative flex w-full select-none items-center justify-center overflow-hidden !bg-[#0a0a0a] ${
          variant === "mobile" ? "aspect-[4/5] max-h-[70dvh]" : "h-full"
        }`}
      >
        {active ? (
          active.mediaType === "VIDEO" ? (
            <video
              key={active.id}
              src={active.mediaUrl}
              poster={active.thumbnailUrl}
              controls
              muted
              loop
              playsInline
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <Image
              key={active.id}
              src={active.mediaUrl || active.thumbnailUrl || ""}
              alt={media.alt}
              fill
              unoptimized
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-contain"
            />
          )
        ) : null}

        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <FeedIcon
              name="heart-filled"
              className="h-24 w-24 animate-ping text-white/90 drop-shadow-2xl"
            />
          </span>
        ) : null}

        {count > 1 ? (
          <>
            {safeIndex > 0 ? (
              <button
                type="button"
                aria-label="Previous slide"
                onClick={(event) => {
                  event.stopPropagation();
                  setSlideIndex((prev) => Math.max(0, prev - 1));
                }}
                className="absolute left-3.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 !text-zinc-950 shadow-lg transition-transform hover:scale-105 hover:bg-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            ) : null}
            {safeIndex < count - 1 ? (
              <button
                type="button"
                aria-label="Next slide"
                onClick={(event) => {
                  event.stopPropagation();
                  setSlideIndex((prev) => Math.min(count - 1, prev + 1));
                }}
                className="absolute right-3.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 !text-zinc-950 shadow-lg transition-transform hover:scale-105 hover:bg-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            ) : null}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-1.5">
              {media.slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Slide ${idx + 1} of ${count}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setSlideIndex(idx);
                  }}
                  className={`pointer-events-auto h-1.5 w-1.5 cursor-pointer rounded-full transition-colors ${
                    idx === safeIndex ? "bg-white" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    );
  }

  if (media.kind === "reel") {
    const isReels = variant === "reels";
    return (
      <div
        onDoubleClick={handleDoubleClick}
        onClick={() => setPausedByUser((prev) => !prev)}
        className={`relative flex w-full cursor-pointer select-none items-center justify-center overflow-hidden ${
          isReels
            ? "h-full !bg-black"
            : variant === "mobile"
              ? "aspect-[4/5] max-h-[70dvh] !bg-[#0a0a0a]"
              : "h-full !bg-[#0a0a0a]"
        }`}
      >
        {resolvedReelSrc ? (
          <video
            ref={videoRef}
            src={resolvedReelSrc}
            poster={media.posterSrc}
            muted={muted}
            loop
            playsInline
            aria-label={media.alt}
            className={
              isReels ? "h-full w-full object-contain" : "max-h-full max-w-full object-contain"
            }
          />
        ) : media.posterSrc ? (
          <Image
            src={media.posterSrc}
            alt={media.alt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-contain"
          />
        ) : null}

        {pausedByUser ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inline-flex h-16 w-16 items-center justify-center rounded-full bg-black/55 !text-white backdrop-blur-sm"
          >
            <FeedIcon name="play" className="ml-0.5 h-7 w-7" />
          </span>
        ) : null}

        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <FeedIcon
              name="heart-filled"
              className="h-24 w-24 animate-ping text-white/90 drop-shadow-2xl"
            />
          </span>
        ) : null}

        <button
          type="button"
          aria-label={muted ? "Unmute reel" : "Mute reel"}
          onClick={(event) => {
            event.stopPropagation();
            setMuted((prev) => !prev);
          }}
          className={`absolute z-30 inline-flex cursor-pointer items-center justify-center rounded-full !text-white backdrop-blur-sm transition-colors ${
            isReels
              ? "right-[52px] top-[max(0.625rem,env(safe-area-inset-top))] h-9 w-9 bg-black/35 hover:bg-black/60"
              : "bottom-4 right-4 h-8 w-8 bg-black/65 hover:bg-black/85"
          }`}
        >
          <FeedIcon name={muted ? "muted" : "sound"} className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (media.kind === "style") {
    return (
      <div
        onDoubleClick={handleDoubleClick}
        className={`relative flex w-full select-none items-center justify-center overflow-hidden !bg-[#0a0a0a] ${
          variant === "mobile" ? "aspect-[16/10]" : "h-full"
        }`}
      >
        <Image
          src={media.backdrop}
          alt={media.backdropAlt}
          fill
          unoptimized
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-contain"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#03bf93]">
              Launchpad · {media.code}
            </p>
            <p className="mt-0.5 font-serif text-[1.5rem] leading-tight !text-white">
              {media.title}
            </p>
          </div>
          <Link
            href={media.href}
            className="shrink-0 rounded-full !bg-white/95 px-3.5 py-1.5 font-sans text-[11.5px] font-semibold !text-black transition-colors hover:!bg-white"
          >
            View style
          </Link>
        </div>
        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <FeedIcon
              name="heart-filled"
              className="h-24 w-24 animate-ping text-white/90 drop-shadow-2xl"
            />
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className={`relative flex w-full select-none items-center justify-center overflow-hidden !bg-[#0a0a0a] px-10 text-center ${
        variant === "mobile" ? "min-h-[220px] py-12" : "h-full py-14"
      }`}
    >
      <p className="max-w-md font-serif text-[2rem] italic leading-snug !text-white">
        &ldquo;{media.text}&rdquo;
      </p>
      {heartBurst ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <FeedIcon
            name="heart-filled"
            className="h-24 w-24 animate-ping text-white/90 drop-shadow-2xl"
          />
        </span>
      ) : null}
    </div>
  );
}

function useStageOpenHandlers(
  openRef: RefObject<(() => void) | null>,
  onDoubleClick: () => void,
) {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      openRef.current?.();
    }, 220);
  };

  const handleDouble = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onDoubleClick();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openRef.current?.();
    }
  };

  return { handleClick, handleDouble, handleKeyDown };
}

function IgPostFooter({
  postId,
  handle,
  captionText,
  prefixItalic,
  metaLine,
  baseLikes,
  baseCommentsCount = 0,
  igComments = [],
  liked,
  saved,
  comments,
  shareUrl,
  dateLabel,
  ctaHref,
  ctaLabel,
  modalMedia,
  openCommentsRef,
  onToggleLike,
  onToggleSave,
  onAddComment,
}: {
  postId: string;
  handle: string;
  captionText?: string;
  prefixItalic?: string;
  metaLine?: string;
  baseLikes: number;
  baseCommentsCount?: number;
  igComments?: InstagramComment[];
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  shareUrl: string;
  dateLabel: string;
  ctaHref?: string;
  ctaLabel?: string;
  modalMedia?: ModalMediaPreview;
  openCommentsRef?: RefObject<(() => void) | null>;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string, media?: LocalCommentMedia) => boolean;
}) {
  const [activeDialog, setActiveDialog] = useState<"likes" | "comments" | "share" | null>(null);
  const [reelCommentsOpen, setReelCommentsOpen] = useState(false);
  const [reelCaptionExpanded, setReelCaptionExpanded] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<LocalCommentMedia | null>(null);
  const [activePicker, setActivePicker] = useState<CommentPickerMode>(null);
  const [composerNotice, setComposerNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const modalCommentInputRef = useRef<HTMLInputElement>(null);
  const inlinePhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!openCommentsRef) return;
    openCommentsRef.current = () => {
      setComposerNotice("");
      setActivePicker(null);
      setReelCommentsOpen(false);
      setReelCaptionExpanded(false);
      setActiveDialog("comments");
      if (getDesktopLgSnapshot()) {
        window.setTimeout(
          () => modalCommentInputRef.current?.focus({ preventScroll: true }),
          80,
        );
      }
    };
    return () => {
      openCommentsRef.current = null;
    };
  }, [openCommentsRef]);
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isDesktopLg = useSyncExternalStore(subscribeDesktopLg, getDesktopLgSnapshot, () => false);
  const isMobileReel = !isDesktopLg && modalMedia?.kind === "reel";
  const profileAvatar = useSyncExternalStore(
    subscribeProfileAvatar,
    readProfileAvatarSnapshot,
    () => EMPTY_PROFILE_AVATAR,
  );

  useEffect(() => {
    if (!activeDialog) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (document.querySelector('[data-login-prompt-modal="true"]')) return;
        if (activeDialog === "comments" && activePicker) {
          setActivePicker(null);
          return;
        }
        if (activeDialog === "comments" && isMobileReel && reelCommentsOpen) {
          setReelCommentsOpen(false);
          return;
        }
        setActivePicker(null);
        setReelCommentsOpen(false);
        setActiveDialog(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeDialog, activePicker, isMobileReel, reelCommentsOpen]);

  const resolvedShareUrl =
    shareUrl.startsWith("http") || typeof window === "undefined"
      ? shareUrl
      : `${window.location.origin}${shareUrl}`;
  const isInstagramPermalink = /^https?:\/\/(www\.)?instagram\.com\//i.test(resolvedShareUrl);
  const shareText = (captionText || `${handle} on Classified.`).split("\n")[0].slice(0, 140);

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(resolvedShareUrl).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      });
    }
  };

  const handleNativeShare = () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setShareFailed(false);
      void navigator
        .share({
          title: handle,
          text: shareText,
          url: resolvedShareUrl,
        })
        .catch(() => {
          setShareFailed(true);
        });
    }
  };

  const submitCommentPayload = (text: string, media?: LocalCommentMedia): boolean => {
    if (!text.trim() && !media) return false;
    setComposerNotice("");
    const loggedInNow = getIsLoggedIn();
    const ok = onAddComment(text, media);
    if (!ok && loggedInNow) {
      setComposerNotice("Could not save locally — browser storage may be full.");
    }
    return ok;
  };

  const handleCommentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() && !attachment) return;
    const ok = submitCommentPayload(draft, attachment ?? undefined);
    if (ok) {
      setDraft("");
      setAttachment(null);
      setActivePicker(null);
      setReelCommentsOpen(true);
      setActiveDialog("comments");
    }
  };

  const handleInlinePhotoPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const result = await prepareCommentPhoto(file);
    setReelCommentsOpen(true);
    setActiveDialog("comments");
    if ("error" in result) {
      setComposerNotice(result.error);
      return;
    }
    setComposerNotice("");
    setAttachment(result.media);
    setActivePicker(null);
    window.setTimeout(() => modalCommentInputRef.current?.focus({ preventScroll: true }), 80);
  };

  const likeTotal = baseLikes + (liked ? 1 : 0);
  const igRepliesCount = igComments.reduce(
    (sum, comment) => sum + (comment.replies?.length ?? 0),
    0,
  );
  const fetchedTotalIgComments = igComments.length + igRepliesCount;
  const totalCommentsShown = Math.max(baseCommentsCount, fetchedTotalIgComments) + comments.length;
  const hasCommentList = igComments.length > 0 || comments.length > 0;
  const canNativeShare =
    isMounted && typeof navigator !== "undefined" && typeof navigator.share === "function";

  const shareTargets = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${resolvedShareUrl}`)}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(resolvedShareUrl)}`,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(resolvedShareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(resolvedShareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
  ];

  return (
    <div className="px-3 pt-2.5 sm:px-0">
      {/* Modern Instagram Action Row (separate Like, Like Count, Comments & Share buttons) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-5">
          {/* Separate Heart button + Like Count button */}
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={liked}
              aria-label={liked ? "Unlike" : "Like"}
              onClick={onToggleLike}
              className={`inline-flex cursor-pointer items-center justify-center rounded-full p-1 -m-1 transition-transform duration-150 hover:opacity-65 active:scale-90 ${
                liked ? "text-[#027559] dark:text-[#03bf93]" : "text-zinc-950 dark:text-white"
              }`}
            >
              <FeedIcon name={liked ? "heart-filled" : "heart"} className="h-[22px] w-[22px]" />
            </button>
            {likeTotal > 0 ? (
              <button
                type="button"
                aria-label={`View ${likeTotal} ${likeTotal === 1 ? "like" : "likes"}`}
                onClick={() => setActiveDialog("likes")}
                className="cursor-pointer rounded px-1 py-0.5 font-sans text-[13.5px] font-semibold leading-none text-zinc-950 tabular-nums transition-opacity hover:opacity-65 dark:text-white"
              >
                {formatCompactCount(likeTotal)}
              </button>
            ) : null}
          </div>

          {/* Separate Comments button */}
          <button
            type="button"
            aria-label={
              totalCommentsShown > 0
                ? `Open ${totalCommentsShown} ${totalCommentsShown === 1 ? "comment" : "comments"}`
                : "Open comments"
            }
            onClick={() => {
              setReelCommentsOpen(true);
              setActiveDialog("comments");
              window.setTimeout(
                () => modalCommentInputRef.current?.focus({ preventScroll: true }),
                80,
              );
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full p-1 -m-1 text-zinc-950 transition-opacity hover:opacity-65 dark:text-white"
          >
            <FeedIcon name="comment" className="h-[21px] w-[21px]" />
            {totalCommentsShown > 0 ? (
              <span className="font-sans text-[13.5px] font-semibold leading-none tabular-nums">
                {formatCompactCount(totalCommentsShown)}
              </span>
            ) : null}
          </button>

          {/* Separate Share button */}
          <button
            type="button"
            aria-label="Share post"
            onClick={() => {
              setShareFailed(false);
              setActiveDialog("share");
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full p-1 -m-1 text-zinc-950 transition-opacity hover:opacity-65 dark:text-white"
          >
            <FeedIcon name="share" className="h-[20px] w-[20px]" />
          </button>
        </div>

        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? "Remove post from Saved" : "Save post"}
          onClick={onToggleSave}
          className="cursor-pointer rounded-full p-1 -m-1 text-zinc-950 transition-transform duration-150 hover:opacity-65 active:scale-90 dark:text-white"
        >
          <FeedIcon name={saved ? "bookmark-filled" : "bookmark"} className="h-[21px] w-[21px]" />
        </button>
      </div>

      {/* Caption BELOW Media */}
      {captionText ? (
        <div className="mt-2.5">
          <IgCaption handle={handle} text={captionText} prefixItalic={prefixItalic} />
        </div>
      ) : null}

      {/* Inline Drop/Meta link */}
      {ctaHref && ctaLabel ? (
        <Link
          href={ctaHref}
          className="mt-1.5 inline-flex items-center gap-1 font-sans text-[12.5px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
        >
          <span>{ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : null}

      {/* Compact link to open full Comments modal */}
      {hasCommentList || totalCommentsShown > 0 ? (
        <button
          type="button"
          onClick={() => {
            setReelCommentsOpen(true);
            setActiveDialog("comments");
          }}
          className="mt-1.5 block cursor-pointer font-sans text-[13px] text-zinc-500 hover:text-zinc-700 dark:text-neutral-400 dark:hover:text-neutral-200"
        >
          {`View ${totalCommentsShown === 1 ? "1 comment" : `all ${totalCommentsShown} comments`}`}
        </button>
      ) : null}

      {/* Date & compact view line */}
      <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-zinc-400 dark:text-neutral-500">
        {dateLabel}
        {metaLine ? ` · ${metaLine}` : ""}
      </p>

      {/* Borderless IG Add a comment... row */}
      <form onSubmit={handleCommentSubmit} className="mt-2 flex items-center gap-1.5">
        <input
          ref={inlinePhotoInputRef}
          type="file"
          accept={PHOTO_ACCEPT}
          onChange={handleInlinePhotoPick}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
        <label htmlFor={`comment-${postId}`} className="sr-only">
          Add a comment
        </label>
        <input
          ref={commentInputRef}
          id={`comment-${postId}`}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a comment..."
          className="pill-input h-7 min-w-0 flex-1 bg-transparent font-sans text-[13px] text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
        />
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            aria-label="Add emoji"
            title="Emoji"
            onClick={() => {
              setComposerNotice("");
              setReelCommentsOpen(true);
              setActiveDialog("comments");
              setActivePicker("emoji");
            }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ComposerSmileIcon className="h-[16px] w-[16px]" />
          </button>
          <button
            type="button"
            aria-label="Attach GIF"
            title="GIF"
            onClick={() => {
              setComposerNotice("");
              setReelCommentsOpen(true);
              setActiveDialog("comments");
              setActivePicker("gif");
            }}
            className="inline-flex h-7 cursor-pointer items-center justify-center rounded-full px-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ComposerGifBadge className="h-[16px] text-[8px]" />
          </button>
          <button
            type="button"
            aria-label="Attach photo"
            title="Attach photo only"
            onClick={() => {
              setComposerNotice("");
              inlinePhotoInputRef.current?.click();
            }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-neutral-500 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ComposerPhotoIcon className="h-[16px] w-[16px]" />
          </button>
        </div>
        {draft.trim() ? (
          <button
            type="submit"
            className="ml-1 cursor-pointer font-sans text-[13px] font-semibold text-[#027559] transition-opacity hover:opacity-75 dark:text-[#03bf93]"
          >
            Post
          </button>
        ) : null}
      </form>

      {/* Portaled Modals: Likes / Comments / Share */}
      {isMounted && activeDialog
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                activeDialog === "likes"
                  ? "Likes"
                  : activeDialog === "comments"
                    ? "Comments"
                    : "Share post"
              }
              onClick={(event) => {
                if (event.target === event.currentTarget) setActiveDialog(null);
              }}
              className={`fixed inset-0 z-[70] flex items-end justify-center backdrop-blur-sm sm:items-center ${
                activeDialog === "comments" || activeDialog === "likes"
                  ? isDesktopLg
                    ? activeDialog === "comments"
                      ? "bg-black/75 p-0 sm:p-4 lg:p-8"
                      : "bg-black/60 p-0 sm:p-4"
                    : isMobileReel && activeDialog === "comments"
                      ? "bg-black p-0"
                      : "bg-white p-0 dark:bg-[#080808]"
                  : "bg-black/60 p-0 sm:p-4"
              }`}
            >
              {/* LIKES DIALOG — full-screen Facebook view on phone, centered card on PC */}
              {activeDialog === "likes" ? (
                <div
                  className={
                    isDesktopLg
                      ? "flex max-h-[82dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white text-zinc-950 shadow-2xl dark:border-white/15 dark:bg-[#141414] dark:text-white"
                      : "flex h-dvh w-full flex-col overflow-hidden bg-white text-zinc-950 dark:bg-[#080808] dark:text-white"
                  }
                >
                  <div
                    className={`flex shrink-0 items-center justify-between border-b border-zinc-200/80 dark:border-white/10 ${
                      isDesktopLg ? "px-4 py-3.5" : "h-13 px-2.5"
                    }`}
                  >
                    {!isDesktopLg ? (
                      <button
                        type="button"
                        aria-label="Back"
                        onClick={() => setActiveDialog(null)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-900 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
                        </svg>
                      </button>
                    ) : (
                      <span className="w-8" aria-hidden="true" />
                    )}
                    <h3 className="font-sans text-[15px] font-bold text-zinc-950 dark:text-white">
                      Likes{likeTotal > 0 ? ` (${formatCompactCount(likeTotal)})` : ""}
                    </h3>
                    {isDesktopLg ? (
                      <button
                        type="button"
                        aria-label="Close likes dialog"
                        onClick={() => setActiveDialog(null)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/10"
                      >
                        <StoreIcon name="close" size={17} />
                      </button>
                    ) : (
                      <span className="w-9" aria-hidden="true" />
                    )}
                  </div>

                  <div className="scrollbar-hide min-h-0 flex-1 divide-y divide-zinc-200/75 overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:divide-white/10">
                    {/* Classified. Likes Section */}
                    <section aria-label="Classified likes" className="px-5 py-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-400">
                          Classified. Likes
                        </h4>
                        <span className="font-mono text-[10px] text-zinc-400 tabular-nums dark:text-neutral-500">
                          {liked ? 1 : 0}
                        </span>
                      </div>

                      {liked ? (
                        <div className="flex items-center gap-3">
                          <Link
                            href="/profile/"
                            onClick={() => setActiveDialog(null)}
                            className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200/80 !bg-black font-serif text-[12px] italic !text-white transition-opacity hover:opacity-85 dark:border-white/15 dark:!bg-[#262626]"
                          >
                            {profileAvatar.avatarUrl ? (
                              <Image
                                src={profileAvatar.avatarUrl}
                                alt={profileAvatar.displayName}
                                width={40}
                                height={40}
                                unoptimized
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              profileAvatar.initials
                            )}
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              href="/profile/"
                              onClick={() => setActiveDialog(null)}
                              className="flex items-center gap-1.5 font-sans text-[13.5px] font-semibold text-zinc-950 hover:underline dark:text-white"
                            >
                              <span className="truncate">{profileAvatar.displayName}</span>
                              <span className="shrink-0 rounded-full bg-[#027559]/12 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.06em] text-[#027559] dark:bg-[#03bf93]/15 dark:text-[#03bf93]">
                                You
                              </span>
                            </Link>
                            <p className="truncate font-sans text-[11.5px] text-zinc-500 dark:text-neutral-400">
                              {profileAvatar.handle ? `@${profileAvatar.handle}` : "Classified. member"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={onToggleLike}
                            className="shrink-0 cursor-pointer rounded-full border border-zinc-200 px-3 py-1.5 font-sans text-[11.5px] font-semibold text-zinc-700 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:text-neutral-200 dark:hover:border-white/40 dark:hover:text-white"
                          >
                            Unlike
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-50 px-3.5 py-3 dark:bg-white/[0.04]">
                          <p className="font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                            No Classified. likes yet.
                          </p>
                          <button
                            type="button"
                            onClick={onToggleLike}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full !bg-black px-3.5 py-1.5 font-sans text-[12px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                          >
                            <FeedIcon name="heart" className="h-3.5 w-3.5" />
                            <span>Like</span>
                          </button>
                        </div>
                      )}
                    </section>

                    {/* Instagram Likes Section */}
                    {isInstagramPermalink || baseLikes > 0 ? (
                      <section aria-label="Instagram likes" className="px-5 py-4">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-400">
                            Instagram Likes
                          </h4>
                          <span className="font-mono text-[10px] text-zinc-400 tabular-nums dark:text-neutral-500">
                            {formatCompactCount(baseLikes)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <a
                            href={getInstagramProfileUrl(handle)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 transition-opacity hover:opacity-85"
                          >
                            <BrandAvatar sizeClass="h-9 w-9" textClass="text-[13px]" />
                          </a>
                          <div className="min-w-0 flex-1">
                            <a
                              href={getInstagramProfileUrl(handle)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-sans text-[13.5px] font-semibold text-zinc-950 hover:underline dark:text-white"
                            >
                              <span className="truncate">@{handle}</span>
                              <FeedIcon
                                name="verified"
                                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
                              />
                            </a>
                            <p className="font-sans text-[11.5px] text-zinc-500 dark:text-neutral-400">
                              {formatCompactCount(baseLikes)}{" "}
                              {baseLikes === 1 ? "like" : "likes"} on Instagram
                            </p>
                          </div>
                        </div>
                      </section>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {/* COMMENTS DIALOG — Facebook Reels on phone videos, Facebook post on phone photos, IG split on PC */}
              {activeDialog === "comments" ? (
                <div
                  className={
                    isDesktopLg
                      ? `flex overflow-hidden border border-[#DEDCD5] bg-white text-zinc-950 shadow-2xl dark:border-white/15 dark:bg-[#141414] dark:text-white ${
                          modalMedia
                            ? "h-[min(860px,90dvh)] w-[min(1180px,94vw)] flex-row rounded-[12px]"
                            : "max-h-[84dvh] w-full max-w-[520px] flex-col rounded-2xl"
                        }`
                      : isMobileReel
                        ? "relative flex h-dvh w-full flex-col overflow-hidden !bg-black !text-white"
                        : "flex h-dvh w-full flex-col overflow-hidden bg-white text-zinc-950 dark:bg-[#080808] dark:text-white"
                  }
                >
                  {/* PC Left Media Stage */}
                  {isDesktopLg && modalMedia ? (
                    <div className="flex min-w-0 flex-1 overflow-hidden !bg-[#0a0a0a]">
                      <ModalMediaStage
                        media={modalMedia}
                        liked={liked}
                        onToggleLike={onToggleLike}
                        variant="modal"
                      />
                    </div>
                  ) : null}

                  {/* Phone: Immersive Facebook Reels full-screen player */}
                  {isMobileReel && modalMedia ? (
                    <>
                      <div className="absolute inset-0">
                        <ModalMediaStage
                          media={modalMedia}
                          liked={liked}
                          onToggleLike={onToggleLike}
                          variant="reels"
                        />
                      </div>

                      {/* Floating Top Bar */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between bg-gradient-to-b from-black/65 to-transparent px-3 pt-[env(safe-area-inset-top)]">
                        <div className="pointer-events-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Back to feed"
                            onClick={() => {
                              setActivePicker(null);
                              setReelCommentsOpen(false);
                              setActiveDialog(null);
                            }}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/25 !text-white backdrop-blur-sm transition-colors hover:bg-black/50"
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className="h-5 w-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
                            </svg>
                          </button>
                          <span className="font-sans text-[15px] font-bold tracking-tight !text-white drop-shadow-sm">
                            Reels
                          </span>
                        </div>

                        {isInstagramPermalink ? (
                          <a
                            href={resolvedShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open reel on Instagram"
                            className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/35 !text-white backdrop-blur-sm transition-colors hover:bg-black/60"
                          >
                            <StoreIcon name="instagram" size={17} />
                          </a>
                        ) : null}
                      </div>

                      {/* Bottom Gradient Scrim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-60 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
                      />

                      {/* Right Floating Action Rail */}
                      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-3 z-20 flex flex-col items-center gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            aria-pressed={liked}
                            aria-label={liked ? "Unlike" : "Like"}
                            onClick={onToggleLike}
                            className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/30 backdrop-blur-sm transition-transform active:scale-90 ${
                              liked ? "text-[#03bf93]" : "!text-white"
                            }`}
                          >
                            <FeedIcon
                              name={liked ? "heart-filled" : "heart"}
                              className="h-6 w-6 drop-shadow"
                            />
                          </button>
                          {likeTotal > 0 ? (
                            <button
                              type="button"
                              aria-label={`View ${likeTotal} likes`}
                              onClick={() => {
                                setActivePicker(null);
                                setReelCommentsOpen(false);
                                setActiveDialog("likes");
                              }}
                              className="cursor-pointer font-sans text-[12px] font-semibold !text-white tabular-nums drop-shadow"
                            >
                              {formatCompactCount(likeTotal)}
                            </button>
                          ) : null}
                        </div>

                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            aria-label="Open comments"
                            onClick={() => {
                              setActivePicker(null);
                              setReelCommentsOpen(true);
                            }}
                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/30 !text-white backdrop-blur-sm transition-transform active:scale-90"
                          >
                            <FeedIcon name="comment" className="h-[22px] w-[22px] drop-shadow" />
                          </button>
                          {totalCommentsShown > 0 ? (
                            <span className="font-sans text-[12px] font-semibold !text-white tabular-nums drop-shadow">
                              {formatCompactCount(totalCommentsShown)}
                            </span>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          aria-label="Share reel"
                          onClick={() => {
                            setActivePicker(null);
                            setShareFailed(false);
                            setActiveDialog("share");
                          }}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/30 !text-white backdrop-blur-sm transition-transform active:scale-90"
                        >
                          <FeedIcon name="share" className="h-[21px] w-[21px] drop-shadow" />
                        </button>

                        <button
                          type="button"
                          aria-pressed={saved}
                          aria-label={saved ? "Remove reel from Saved" : "Save reel"}
                          onClick={onToggleSave}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/30 !text-white backdrop-blur-sm transition-transform active:scale-90"
                        >
                          <FeedIcon
                            name={saved ? "bookmark-filled" : "bookmark"}
                            className="h-[21px] w-[21px] drop-shadow"
                          />
                        </button>
                      </div>

                      {/* Bottom-Left Author + Expandable Caption */}
                      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-4 right-20 z-20">
                        <div className="flex items-center gap-2.5">
                          <BrandAvatar sizeClass="h-8 w-8" textClass="text-[12px]" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="truncate font-sans text-[14px] font-semibold !text-white drop-shadow-sm">
                                {handle}
                              </span>
                              <FeedIcon
                                name="verified"
                                className="h-3.5 w-3.5 shrink-0 text-[#03bf93]"
                              />
                            </div>
                            <p className="font-mono text-[9.5px] uppercase tracking-[0.06em] !text-white/75">
                              {dateLabel}
                              {metaLine ? ` · ${metaLine}` : ""}
                            </p>
                          </div>
                        </div>

                        {captionText ? (
                          <button
                            type="button"
                            onClick={() => setReelCaptionExpanded((prev) => !prev)}
                            className="mt-2.5 block w-full cursor-pointer text-left"
                          >
                            <p
                              className={`font-sans text-[13px] leading-snug !text-white/95 drop-shadow-sm ${
                                reelCaptionExpanded
                                  ? "scrollbar-hide max-h-36 overflow-y-auto"
                                  : "line-clamp-2"
                              }`}
                            >
                              {captionText}
                            </p>
                          </button>
                        ) : null}
                      </div>

                      {/* Backdrop behind slide-up comments drawer */}
                      {reelCommentsOpen ? (
                        <button
                          type="button"
                          aria-label="Close comments"
                          onClick={() => {
                            setActivePicker(null);
                            setReelCommentsOpen(false);
                          }}
                          className="absolute inset-0 z-30 bg-black/45"
                        />
                      ) : null}
                    </>
                  ) : null}

                  {/* Comments Pane (Drawer on phone Reels / Full-screen Facebook post on phone photos / Right pane on PC) */}
                  <div
                    className={
                      isMobileReel
                        ? reelCommentsOpen
                          ? "absolute inset-x-0 bottom-0 z-40 flex max-h-[74dvh] flex-col overflow-hidden rounded-t-2xl border-t border-zinc-200/80 bg-white text-zinc-950 shadow-2xl dark:border-white/15 dark:bg-[#141414] dark:text-white"
                          : "hidden"
                        : `flex min-h-0 flex-1 flex-col ${
                            isDesktopLg && modalMedia
                              ? "w-[420px] flex-none border-l border-zinc-200/80 xl:w-[460px] dark:border-white/10"
                              : ""
                          }`
                    }
                  >
                    {/* Header: Drawer handle + title on mobile Reels / Sticky Back on mobile photos / Author on PC */}
                    {isMobileReel ? (
                      <div className="shrink-0 border-b border-zinc-200/80 px-4 pb-3 pt-2 dark:border-white/10">
                        <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-zinc-300 dark:bg-white/25" />
                        <div className="flex items-center justify-between">
                          <span className="w-8" aria-hidden="true" />
                          <h3 className="font-sans text-[14.5px] font-bold text-zinc-950 dark:text-white">
                            Comments{totalCommentsShown > 0 ? ` (${totalCommentsShown})` : ""}
                          </h3>
                          <button
                            type="button"
                            aria-label="Close comments"
                            onClick={() => {
                              setActivePicker(null);
                              setReelCommentsOpen(false);
                            }}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/10"
                          >
                            <StoreIcon name="close" size={17} />
                          </button>
                        </div>
                      </div>
                    ) : !isDesktopLg ? (
                      <div className="flex h-13 shrink-0 items-center justify-between border-b border-zinc-200/80 px-2.5 dark:border-white/10">
                        <button
                          type="button"
                          aria-label="Back to feed"
                          onClick={() => {
                            setActivePicker(null);
                            setActiveDialog(null);
                          }}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-900 transition-colors hover:bg-zinc-100 dark:text-white dark:hover:bg-white/10"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
                          </svg>
                        </button>
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate font-sans text-[14.5px] font-bold text-zinc-950 dark:text-white">
                            {handle === "you" ? "Post" : handle}
                          </span>
                          {handle !== "you" ? (
                            <FeedIcon
                              name="verified"
                              className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
                            />
                          ) : null}
                        </div>
                        {isInstagramPermalink ? (
                          <a
                            href={resolvedShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open post on Instagram"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                          >
                            <StoreIcon name="instagram" size={17} />
                          </a>
                        ) : ctaHref ? (
                          <Link
                            href={ctaHref}
                            aria-label={ctaLabel || "Open style"}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                          >
                            <StoreIcon name="arrow-up-right" size={17} />
                          </Link>
                        ) : (
                          <span className="w-9" aria-hidden="true" />
                        )}
                      </div>
                    ) : (
                      /* PC: Instagram-style author header */
                      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200/80 px-4 py-3 dark:border-white/10">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {handle === "you" ? (
                            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#027559] font-sans text-[10px] font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-black">
                              {profileAvatar.avatarUrl ? (
                                <Image
                                  src={profileAvatar.avatarUrl}
                                  alt={profileAvatar.displayName}
                                  fill
                                  unoptimized
                                  sizes="32px"
                                  className="object-cover"
                                />
                              ) : (
                                profileAvatar.initials
                              )}
                            </span>
                          ) : (
                            <BrandAvatar />
                          )}
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                              {handle}
                            </span>
                            {handle !== "you" ? (
                              <FeedIcon
                                name="verified"
                                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
                              />
                            ) : null}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {isInstagramPermalink ? (
                            <a
                              href={resolvedShareUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open post on Instagram"
                              title="Open on Instagram"
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                            >
                              <StoreIcon name="instagram" size={16} />
                            </a>
                          ) : ctaHref ? (
                            <Link
                              href={ctaHref}
                              aria-label={ctaLabel || "Open style"}
                              title={ctaLabel || "Open style"}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                            >
                              <StoreIcon name="arrow-up-right" size={16} />
                            </Link>
                          ) : null}
                          <button
                            type="button"
                            aria-label="Close comments dialog"
                            onClick={() => setActiveDialog(null)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                          >
                            <StoreIcon name="close" size={17} />
                          </button>
                        </div>
                      </div>
                    )}

                    <div
                      className={`scrollbar-hide min-h-0 flex-1 overflow-y-auto ${
                        isDesktopLg || isMobileReel ? "px-4 py-3.5" : "pb-4"
                      }`}
                    >
                      {/* Phone (photos/styles/notes only): Facebook-style Author + Caption ABOVE full-width media + stats + equal action bar */}
                      {!isDesktopLg && !isMobileReel ? (
                        <div className="mb-3">
                          <div className="flex items-center gap-2.5 px-4 pb-2.5 pt-3.5">
                            {handle === "you" ? (
                              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#027559] font-sans text-[11px] font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-black">
                                {profileAvatar.avatarUrl ? (
                                  <Image
                                    src={profileAvatar.avatarUrl}
                                    alt={profileAvatar.displayName}
                                    fill
                                    unoptimized
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                ) : (
                                  profileAvatar.initials
                                )}
                              </span>
                            ) : (
                              <BrandAvatar sizeClass="h-9 w-9" textClass="text-[13px]" />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="truncate font-sans text-[14px] font-semibold text-zinc-950 dark:text-white">
                                  {handle}
                                </span>
                                {handle !== "you" ? (
                                  <FeedIcon
                                    name="verified"
                                    className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
                                  />
                                ) : null}
                              </div>
                              <p className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-zinc-500 dark:text-neutral-400">
                                {dateLabel}
                                {metaLine ? ` · ${metaLine}` : ""}
                              </p>
                            </div>
                          </div>

                          {captionText ? (
                            <div className="px-4 pb-3">
                              <IgCaption
                                handle={handle}
                                text={captionText}
                                prefixItalic={prefixItalic}
                                hideHandle
                              />
                            </div>
                          ) : null}

                          {modalMedia ? (
                            <div className="w-full overflow-hidden !bg-[#0a0a0a]">
                              <ModalMediaStage
                                media={modalMedia}
                                liked={liked}
                                onToggleLike={onToggleLike}
                                variant="mobile"
                              />
                            </div>
                          ) : null}

                          {/* Facebook-style engagement stats bar */}
                          {likeTotal > 0 || totalCommentsShown > 0 ? (
                            <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[12.5px] text-zinc-500 dark:text-neutral-400">
                              {likeTotal > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActivePicker(null);
                                    setActiveDialog("likes");
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1.5 font-sans font-medium text-zinc-700 tabular-nums hover:underline dark:text-neutral-300"
                                >
                                  <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#027559] !text-white dark:bg-[#03bf93] dark:!text-black">
                                    <FeedIcon name="heart-filled" className="h-2.5 w-2.5" />
                                  </span>
                                  <span>{formatCompactCount(likeTotal)}</span>
                                </button>
                              ) : (
                                <span />
                              )}
                              {totalCommentsShown > 0 ? (
                                <span className="font-sans tabular-nums">
                                  {formatCompactCount(totalCommentsShown)}{" "}
                                  {totalCommentsShown === 1 ? "comment" : "comments"}
                                </span>
                              ) : null}
                            </div>
                          ) : null}

                          {/* Facebook-style equal action row */}
                          <div className="mx-4 grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-1 border-y border-zinc-200/80 py-1 dark:border-white/10">
                            <button
                              type="button"
                              aria-pressed={liked}
                              onClick={onToggleLike}
                              className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg font-sans text-[13px] font-semibold transition-colors hover:bg-zinc-100 dark:hover:bg-white/[0.06] ${
                                liked
                                  ? "text-[#027559] dark:text-[#03bf93]"
                                  : "text-zinc-700 dark:text-neutral-200"
                              }`}
                            >
                              <FeedIcon
                                name={liked ? "heart-filled" : "heart"}
                                className="h-[18px] w-[18px]"
                              />
                              <span>Like</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                modalCommentInputRef.current?.focus({ preventScroll: true })
                              }
                              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg font-sans text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                            >
                              <FeedIcon name="comment" className="h-[17px] w-[17px]" />
                              <span>Comment</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActivePicker(null);
                                setShareFailed(false);
                                setActiveDialog("share");
                              }}
                              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg font-sans text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                            >
                              <FeedIcon name="share" className="h-[17px] w-[17px]" />
                              <span>Share</span>
                            </button>
                            <button
                              type="button"
                              aria-pressed={saved}
                              aria-label={saved ? "Remove post from Saved" : "Save post"}
                              onClick={onToggleSave}
                              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-zinc-100 dark:hover:bg-white/[0.06] ${
                                saved
                                  ? "text-zinc-950 dark:text-white"
                                  : "text-zinc-600 dark:text-neutral-300"
                              }`}
                            >
                              <FeedIcon
                                name={saved ? "bookmark-filled" : "bookmark"}
                                className="h-[18px] w-[18px]"
                              />
                            </button>
                          </div>
                        </div>
                      ) : captionText ? (
                        /* PC clean caption prose (no duplicate avatar, handle, or date) */
                        <div className="mb-3.5 border-b border-zinc-200/70 pb-3.5 dark:border-white/10">
                          <IgCaption
                            handle={handle}
                            text={captionText}
                            prefixItalic={prefixItalic}
                            hideHandle
                          />
                        </div>
                      ) : null}

                      <div className={!isDesktopLg && !isMobileReel ? "px-4" : ""}>

                    {hasCommentList ? (
                      <ul className="space-y-3.5">
                        {igComments.map((comment) => {
                          const isOwnBrand =
                            comment.username.toLowerCase() === syncedUsername.toLowerCase();
                          const profileUrl = getInstagramProfileUrl(comment.username);
                          const replies = comment.replies ?? [];
                          const repliesOpen = Boolean(expandedReplies[comment.id]);
                          return (
                            <li key={comment.id} className="space-y-2.5">
                              <div className="flex items-start gap-3">
                                <a
                                  href={profileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open @${comment.username} on Instagram`}
                                  className="shrink-0 transition-opacity hover:opacity-80"
                                >
                                  {isOwnBrand && syncedProfilePicUrl ? (
                                    <span className="relative block h-8 w-8 overflow-hidden rounded-full border border-[#DEDCD5] bg-black dark:border-white/15">
                                      <Image
                                        src={syncedProfilePicUrl}
                                        alt={`@${comment.username}`}
                                        fill
                                        unoptimized
                                        sizes="32px"
                                        className="object-cover"
                                      />
                                    </span>
                                  ) : (
                                    <span
                                      className={`flex h-8 w-8 items-center justify-center rounded-full font-sans text-[11px] font-bold uppercase ${getCommentAvatarTone(comment.username)}`}
                                    >
                                      {comment.username.slice(0, 2)}
                                    </span>
                                  )}
                                </a>
                                <div className="min-w-0 flex-1">
                                  <div
                                    className={
                                      !isDesktopLg
                                        ? "inline-block max-w-full rounded-2xl bg-zinc-100/90 px-3.5 py-2 dark:bg-white/[0.06]"
                                        : ""
                                    }
                                  >
                                    <p className="font-sans text-[13.5px] leading-snug text-zinc-900 dark:text-zinc-100">
                                      <a
                                        href={profileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={
                                          !isDesktopLg
                                            ? "block font-semibold text-zinc-950 hover:underline dark:text-white"
                                            : "mr-1.5 font-semibold text-zinc-950 hover:underline dark:text-white"
                                        }
                                      >
                                        {comment.username}
                                      </a>
                                      <span>{comment.text}</span>
                                    </p>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9.5px] text-zinc-400 dark:text-neutral-500">
                                    <span>{formatUtcDate(comment.timestamp)}</span>
                                    <span>· Comment from Instagram</span>
                                    {comment.likesCount > 0 ? (
                                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-600 dark:text-neutral-300">
                                        <span aria-hidden="true">·</span>
                                        <FeedIcon
                                          name="heart-filled"
                                          className="h-2.5 w-2.5 text-[#027559] dark:text-[#03bf93]"
                                        />
                                        <span>
                                          {comment.likesCount}{" "}
                                          {comment.likesCount === 1 ? "like" : "likes"}
                                        </span>
                                      </span>
                                    ) : null}
                                  </div>

                                  {/* Nested Instagram Replies */}
                                  {replies.length > 0 ? (
                                    <div className="mt-2">
                                      <button
                                        type="button"
                                        aria-expanded={repliesOpen}
                                        onClick={() =>
                                          setExpandedReplies((prev) => ({
                                            ...prev,
                                            [comment.id]: !prev[comment.id],
                                          }))
                                        }
                                        className="inline-flex cursor-pointer items-center gap-2 font-sans text-[11.5px] font-semibold text-zinc-500 hover:text-zinc-900 dark:text-neutral-400 dark:hover:text-white"
                                      >
                                        <span
                                          aria-hidden="true"
                                          className="inline-block h-px w-6 bg-zinc-300 dark:bg-white/25"
                                        />
                                        <span>
                                          {repliesOpen
                                            ? "Hide replies"
                                            : `View ${replies.length === 1 ? "1 reply" : `${replies.length} replies`}`}
                                        </span>
                                      </button>

                                      {repliesOpen ? (
                                        <ul className="mt-2.5 space-y-2.5 border-l border-zinc-200 pl-3 dark:border-white/10">
                                          {replies.map((reply) => {
                                            const replyIsOwnBrand =
                                              reply.username.toLowerCase() ===
                                              syncedUsername.toLowerCase();
                                            const replyUrl = getInstagramProfileUrl(reply.username);
                                            return (
                                              <li key={reply.id} className="flex items-start gap-2.5">
                                                <a
                                                  href={replyUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  aria-label={`Open @${reply.username} on Instagram`}
                                                  className="shrink-0 transition-opacity hover:opacity-80"
                                                >
                                                  {replyIsOwnBrand && syncedProfilePicUrl ? (
                                                    <span className="relative block h-6 w-6 overflow-hidden rounded-full border border-[#DEDCD5] bg-black dark:border-white/15">
                                                      <Image
                                                        src={syncedProfilePicUrl}
                                                        alt={`@${reply.username}`}
                                                        fill
                                                        unoptimized
                                                        sizes="24px"
                                                        className="object-cover"
                                                      />
                                                    </span>
                                                  ) : (
                                                    <span
                                                      className={`flex h-6 w-6 items-center justify-center rounded-full font-sans text-[9.5px] font-bold uppercase ${getCommentAvatarTone(reply.username)}`}
                                                    >
                                                      {reply.username.slice(0, 2)}
                                                    </span>
                                                  )}
                                                </a>
                                                <div className="min-w-0 flex-1">
                                                  <div
                                                    className={
                                                      !isDesktopLg
                                                        ? "inline-block max-w-full rounded-2xl bg-zinc-100/90 px-3 py-1.5 dark:bg-white/[0.06]"
                                                        : ""
                                                    }
                                                  >
                                                    <p className="font-sans text-[13px] leading-snug text-zinc-900 dark:text-zinc-100">
                                                      <a
                                                        href={replyUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={
                                                          !isDesktopLg
                                                            ? "block font-semibold text-zinc-950 hover:underline dark:text-white"
                                                            : "mr-1.5 font-semibold text-zinc-950 hover:underline dark:text-white"
                                                        }
                                                      >
                                                        {reply.username}
                                                      </a>
                                                      <span>{reply.text}</span>
                                                    </p>
                                                  </div>
                                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[9px] text-zinc-400 dark:text-neutral-500">
                                                    <span>{formatUtcDate(reply.timestamp)}</span>
                                                    <span>· Reply from Instagram</span>
                                                    {reply.likesCount > 0 ? (
                                                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-600 dark:text-neutral-300">
                                                        <span aria-hidden="true">·</span>
                                                        <FeedIcon
                                                          name="heart-filled"
                                                          className="h-2.5 w-2.5 text-[#027559] dark:text-[#03bf93]"
                                                        />
                                                        <span>
                                                          {reply.likesCount}{" "}
                                                          {reply.likesCount === 1 ? "like" : "likes"}
                                                        </span>
                                                      </span>
                                                    ) : null}
                                                  </div>
                                                </div>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      ) : null}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                        {comments.map((comment) => (
                          <li key={comment.id} className="flex items-start gap-3">
                            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#027559] font-sans text-[10px] font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-black">
                              {profileAvatar.avatarUrl ? (
                                <Image
                                  src={profileAvatar.avatarUrl}
                                  alt={profileAvatar.displayName}
                                  fill
                                  unoptimized
                                  sizes="32px"
                                  className="object-cover"
                                />
                              ) : (
                                profileAvatar.initials
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              {comment.text ? (
                                <div
                                  className={
                                    !isDesktopLg
                                      ? "inline-block max-w-full rounded-2xl bg-zinc-100/90 px-3.5 py-2 dark:bg-white/[0.06]"
                                      : ""
                                  }
                                >
                                  <p className="font-sans text-[13.5px] leading-snug text-zinc-900 dark:text-zinc-100">
                                    <span
                                      className={
                                        !isDesktopLg
                                          ? "block font-semibold text-[#027559] dark:text-[#03bf93]"
                                          : "mr-1.5 font-semibold text-[#027559] dark:text-[#03bf93]"
                                      }
                                    >
                                      You
                                    </span>
                                    <span>{comment.text}</span>
                                  </p>
                                </div>
                              ) : (
                                <p className="font-sans text-[13.5px] font-semibold leading-snug text-[#027559] dark:text-[#03bf93]">
                                  You
                                </p>
                              )}
                              {comment.media ? (
                                <div className="relative mt-2 inline-block max-w-full overflow-hidden rounded-xl border border-zinc-200/80 bg-black/5 dark:border-white/10 dark:bg-white/[0.04]">
                                  <Image
                                    src={comment.media.url}
                                    alt={
                                      comment.media.kind === "gif"
                                        ? comment.media.alt || "Attached GIF"
                                        : comment.media.name || "Attached photo"
                                    }
                                    width={260}
                                    height={260}
                                    unoptimized
                                    className="block h-auto max-h-[240px] w-auto max-w-[260px] object-cover"
                                  />
                                  {comment.media.kind === "gif" ? (
                                    <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.06em] !text-white">
                                      GIF
                                    </span>
                                  ) : null}
                                </div>
                              ) : null}
                              <p className="mt-1 font-mono text-[9.5px] text-zinc-400 dark:text-neutral-500">
                                Local note · {comment.createdAt}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="py-10 text-center">
                        <p className="font-sans text-[14.5px] font-semibold text-zinc-950 dark:text-white">
                          No comments yet
                        </p>
                        <p className="mt-1 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                          Start the conversation with a local note below.
                        </p>
                      </div>
                    )}

                      {baseCommentsCount > fetchedTotalIgComments && isInstagramPermalink ? (
                        <a
                          href={resolvedShareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex items-center gap-1.5 font-sans text-[12.5px] font-semibold text-[#027559] hover:underline dark:text-[#03bf93]"
                        >
                          <StoreIcon name="instagram" size={14} />
                          <span>View remaining comments on Instagram →</span>
                        </a>
                      ) : null}
                      </div>
                    </div>

                      {/* PC IG Action Row, Likes & Date */}
                      {isDesktopLg ? (
                      <div className="shrink-0 border-t border-zinc-200/80 px-4 pb-2.5 pt-2.5 dark:border-white/10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              aria-pressed={liked}
                              aria-label={liked ? "Unlike" : "Like"}
                              onClick={onToggleLike}
                              className={`inline-flex cursor-pointer items-center justify-center rounded-full p-1 -m-1 transition-transform duration-150 hover:opacity-65 active:scale-90 ${
                                liked
                                  ? "text-[#027559] dark:text-[#03bf93]"
                                  : "text-zinc-950 dark:text-white"
                              }`}
                            >
                              <FeedIcon
                                name={liked ? "heart-filled" : "heart"}
                                className="h-[22px] w-[22px]"
                              />
                            </button>
                            <button
                              type="button"
                              aria-label="Focus comment input"
                              onClick={() =>
                                modalCommentInputRef.current?.focus({ preventScroll: true })
                              }
                              className="inline-flex cursor-pointer items-center justify-center rounded-full p-1 -m-1 text-zinc-950 transition-opacity hover:opacity-65 dark:text-white"
                            >
                              <FeedIcon name="comment" className="h-[21px] w-[21px]" />
                            </button>
                            <button
                              type="button"
                              aria-label="Share post"
                              onClick={() => {
                                setActivePicker(null);
                                setShareFailed(false);
                                setActiveDialog("share");
                              }}
                              className="inline-flex cursor-pointer items-center justify-center rounded-full p-1 -m-1 text-zinc-950 transition-opacity hover:opacity-65 dark:text-white"
                            >
                              <FeedIcon name="share" className="h-[20px] w-[20px]" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-pressed={saved}
                            aria-label={saved ? "Remove post from Saved" : "Save post"}
                            onClick={onToggleSave}
                            className="cursor-pointer rounded-full p-1 -m-1 text-zinc-950 transition-transform duration-150 hover:opacity-65 active:scale-90 dark:text-white"
                          >
                            <FeedIcon
                              name={saved ? "bookmark-filled" : "bookmark"}
                              className="h-[21px] w-[21px]"
                            />
                          </button>
                        </div>

                        {likeTotal > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActivePicker(null);
                              setActiveDialog("likes");
                            }}
                            className="mt-2 block cursor-pointer font-sans text-[13px] font-semibold text-zinc-950 tabular-nums transition-opacity hover:opacity-70 dark:text-white"
                          >
                            {formatCompactCount(likeTotal)}{" "}
                            {likeTotal === 1 ? "like" : "likes"}
                          </button>
                        ) : null}

                        <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.06em] text-zinc-400 dark:text-neutral-500">
                          {dateLabel}
                        </p>
                      </div>
                      ) : null}

                      <CommentModalComposer
                        postId={postId}
                        inputRef={modalCommentInputRef}
                        draft={draft}
                        onDraftChange={setDraft}
                        attachment={attachment}
                        onAttachmentChange={setAttachment}
                        activePicker={activePicker}
                        onActivePickerChange={setActivePicker}
                        storageError={composerNotice}
                        onSubmitComment={submitCommentPayload}
                      />
                    </div>
                  </div>
              ) : null}

              {/* SHARE DIALOG */}
              {activeDialog === "share" ? (
                <div className="flex w-full max-w-[420px] flex-col overflow-hidden rounded-t-2xl border border-[#DEDCD5] bg-white text-zinc-950 shadow-2xl dark:border-white/15 dark:bg-[#141414] dark:text-white sm:rounded-2xl">
                  <div className="flex shrink-0 items-center justify-between border-b border-[#DEDCD5] px-4 py-3.5 dark:border-white/10">
                    <span className="w-8" aria-hidden="true" />
                    <h3 className="font-sans text-[15px] font-bold text-zinc-950 dark:text-white">
                      Share
                    </h3>
                    <button
                      type="button"
                      aria-label="Close share dialog"
                      onClick={() => setActiveDialog(null)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 dark:text-neutral-300 dark:hover:bg-white/10"
                    >
                      <StoreIcon name="close" size={17} />
                    </button>
                  </div>

                  <div className="space-y-3 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-4">
                    <div className="grid grid-cols-2 gap-2">
                      {shareTargets.map((target) => (
                        <a
                          key={target.label}
                          href={target.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center justify-between rounded-xl border border-[#DEDCD5] px-3.5 font-sans text-[13px] font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-50 dark:border-white/12 dark:text-white dark:hover:border-white/35 dark:hover:bg-white/[0.06]"
                        >
                          <span>{target.label}</span>
                          <StoreIcon name="arrow-up-right" size={14} className="text-zinc-400" />
                        </a>
                      ))}
                      {isInstagramPermalink ? (
                        <a
                          href={resolvedShareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center justify-between rounded-xl border border-[#DEDCD5] px-3.5 font-sans text-[13px] font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-50 dark:border-white/12 dark:text-white dark:hover:border-white/35 dark:hover:bg-white/[0.06]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <StoreIcon name="instagram" size={14} />
                            <span>Instagram</span>
                          </span>
                          <StoreIcon name="arrow-up-right" size={14} className="text-zinc-400" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl border border-[#DEDCD5] px-3.5 font-sans text-[13px] font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-50 dark:border-white/12 dark:text-white dark:hover:border-white/35 dark:hover:bg-white/[0.06]"
                      >
                        <span className={copied ? "text-[#027559] dark:text-[#03bf93]" : ""}>
                          {copied ? "Copied link" : "Copy link"}
                        </span>
                        <StoreIcon
                          name={copied ? "check" : "arrow-right"}
                          size={14}
                          className={copied ? "text-[#027559] dark:text-[#03bf93]" : "text-zinc-400"}
                        />
                      </button>
                    </div>

                    {canNativeShare ? (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="w-full cursor-pointer rounded-xl !bg-black py-2.5 font-sans text-[13px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                      >
                        Share via device apps...
                      </button>
                    ) : null}

                    {shareFailed ? (
                      <p className="text-center font-sans text-[11.5px] text-zinc-500 dark:text-neutral-400">
                        Device share sheet was cancelled or unavailable — use Copy link or a
                        platform above.
                      </p>
                    ) : null}

                    <p className="truncate rounded-lg bg-zinc-100 px-3 py-2 font-mono text-[10px] text-zinc-500 dark:bg-white/[0.06] dark:text-neutral-400">
                      {resolvedShareUrl}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline Instagram-style Reel / Video Post Card
// ---------------------------------------------------------------------------
function ReelFeedCard({
  post,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
}: {
  post: InstagramPost;
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string, media?: LocalCommentMedia) => boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const loadedRef = useRef(false);
  const openCommentsRef = useRef<(() => void) | null>(null);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);
  const [heartBurst, setHeartBurst] = useState(false);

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
    if (!inView || loadedRef.current || !post.mediaUrl) return;
    loadedRef.current = true;
    if (!post.mediaUrl.endsWith(".txt")) {
      const frame = window.requestAnimationFrame(() => setResolvedSrc(post.mediaUrl));
      return () => window.cancelAnimationFrame(frame);
    }
    let cancelled = false;
    void getCachedVideoBlobUrl(post.mediaUrl).then((url) => {
      if (!cancelled) setResolvedSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [inView, post.mediaUrl]);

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

  const handleDoubleClick = () => {
    if (!liked) onToggleLike();
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };
  const { handleClick, handleDouble, handleKeyDown } = useStageOpenHandlers(
    openCommentsRef,
    handleDoubleClick,
  );

  return (
    <article className="border-b border-zinc-200 pb-4 dark:border-white/10">
      {/* Compact IG Header */}
      <div className="flex items-center justify-between gap-3 px-3 pb-2.5 sm:px-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandAvatar />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                {syncedUsername}
              </span>
              <FeedIcon
                name="verified"
                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <span className="text-zinc-400 dark:text-neutral-500">·</span>
              <span className="shrink-0 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                {formatUtcDate(post.timestamp)}
              </span>
            </div>
            <p className="truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
              {post.mediaType === "REELS" ? "Reel" : "Video"} · Classified. Street
            </p>
          </div>
        </div>

        <a
          href={post.permalink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open reel on Instagram"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <StoreIcon name="instagram" size={16} />
        </a>
      </div>

      {/* Rounded Full-Width Cinema Reel Stage */}
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label="Open reel full view with comments"
        onClick={handleClick}
        onDoubleClick={handleDouble}
        onKeyDown={handleKeyDown}
        className="relative flex w-full cursor-pointer items-center justify-center overflow-hidden !bg-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/60 sm:rounded-[10px] sm:border sm:border-zinc-200/80 dark:sm:border-white/10"
      >
        <div className="relative aspect-[4/5] max-h-[640px] w-full overflow-hidden bg-zinc-950 sm:max-w-[520px]">
          {post.thumbnailUrl ? (
            <img
              src={post.thumbnailUrl}
              alt={post.caption.split("\n")[0] || "Classified street reel"}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          ) : null}

          {resolvedSrc ? (
            <video
              ref={videoRef}
              src={resolvedSrc}
              poster={post.thumbnailUrl}
              autoPlay
              muted={muted}
              loop
              playsInline
              controlsList="nodownload"
              disablePictureInPicture
              preload="none"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : null}

          {heartBurst ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#03bf93] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] motion-safe:animate-[cb-pop-in_0.28s_cubic-bezier(0.22,1,0.36,1)_both]"
            >
              <FeedIcon name="heart-filled" className="h-20 w-20" />
            </span>
          ) : null}

          {/* Corner controls */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              aria-label={pausedByUser ? "Play video" : "Pause video"}
              onClick={(e) => {
                e.stopPropagation();
                setPausedByUser((prev) => !prev);
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full !bg-black/70 !text-white backdrop-blur-sm transition-colors hover:!bg-black"
            >
              <FeedIcon name={pausedByUser ? "play" : "pause"} className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={muted ? "Unmute video" : "Mute video"}
              onClick={(e) => {
                e.stopPropagation();
                setMuted((prev) => !prev);
              }}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full !bg-black/70 !text-white backdrop-blur-sm transition-colors hover:!bg-black"
            >
              <FeedIcon name={muted ? "muted" : "sound"} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <IgPostFooter
        postId={post.id}
        handle={syncedUsername}
        captionText={post.caption}
        metaLine={post.views > 0 ? `${formatCompactCount(post.views)} views` : undefined}
        baseLikes={post.likesCount}
        baseCommentsCount={post.commentsCount}
        igComments={post.comments}
        liked={liked}
        saved={saved}
        comments={comments}
        shareUrl={post.permalink}
        dateLabel={formatUtcDate(post.timestamp)}
        modalMedia={{
          kind: "reel",
          videoSrc: post.mediaUrl,
          posterSrc: post.thumbnailUrl,
          alt: post.caption || "Instagram reel",
        }}
        openCommentsRef={openCommentsRef}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Inline Instagram-style Photo / Carousel Post Card
// ---------------------------------------------------------------------------
function InstagramPhotoCard({
  post,
  liked,
  saved,
  comments,
  onToggleLike,
  onToggleSave,
  onAddComment,
}: {
  post: InstagramPost;
  liked: boolean;
  saved: boolean;
  comments: LocalComment[];
  onToggleLike: () => void;
  onToggleSave: () => void;
  onAddComment: (text: string, media?: LocalCommentMedia) => boolean;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);
  const openCommentsRef = useRef<(() => void) | null>(null);

  const slides: InstagramCarouselChild[] =
    post.children && post.children.length > 0
      ? post.children
      : [
          {
            id: post.id,
            mediaType: "IMAGE",
            mediaUrl: post.mediaUrl || post.thumbnailUrl || "",
            thumbnailUrl: post.thumbnailUrl,
          },
        ];
  const current = slides[Math.min(slideIndex, slides.length - 1)] ?? slides[0];

  const handleDoubleClick = () => {
    if (!liked) onToggleLike();
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };
  const { handleClick, handleDouble, handleKeyDown } = useStageOpenHandlers(
    openCommentsRef,
    handleDoubleClick,
  );

  return (
    <article className="border-b border-zinc-200 pb-4 dark:border-white/10">
      {/* Compact IG Header */}
      <div className="flex items-center justify-between gap-3 px-3 pb-2.5 sm:px-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandAvatar />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                {syncedUsername}
              </span>
              <FeedIcon
                name="verified"
                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <span className="text-zinc-400 dark:text-neutral-500">·</span>
              <span className="shrink-0 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                {formatUtcDate(post.timestamp)}
              </span>
            </div>
            <p className="truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
              {slides.length > 1 ? `Carousel · ${slides.length} items` : "Instagram Post"}
            </p>
          </div>
        </div>

        <a
          href={post.permalink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open post on Instagram"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <StoreIcon name="instagram" size={16} />
        </a>
      </div>

      {/* Media Frame */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Open post full view with comments"
        onClick={handleClick}
        onDoubleClick={handleDouble}
        onKeyDown={handleKeyDown}
        className="relative aspect-[4/5] max-h-[680px] w-full cursor-pointer overflow-hidden bg-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/60 dark:bg-[#0f0f0f] sm:aspect-[5/4] sm:rounded-[10px] sm:border sm:border-zinc-200/80 dark:sm:border-white/10"
      >
        {current.mediaType === "VIDEO" ? (
          <video
            src={current.mediaUrl}
            poster={current.thumbnailUrl}
            controls
            playsInline
            muted
            preload="metadata"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full bg-black object-contain"
          />
        ) : (
          <Image
            src={current.mediaUrl}
            alt={post.caption.split("\n")[0] || "Classified Instagram post"}
            fill
            unoptimized
            sizes="(max-width: 767px) 100vw, 980px"
            className="object-cover object-center"
          />
        )}

        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#03bf93] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] motion-safe:animate-[cb-pop-in_0.28s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <FeedIcon name="heart-filled" className="h-20 w-20" />
          </span>
        ) : null}

        {slides.length > 1 ? (
          <>
            {slideIndex > 0 ? (
              <button
                type="button"
                aria-label="Previous slide"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((prev) => Math.max(0, prev - 1));
                }}
                className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full !bg-black/65 !text-white backdrop-blur-sm hover:!bg-black"
              >
                ‹
              </button>
            ) : null}
            {slideIndex < slides.length - 1 ? (
              <button
                type="button"
                aria-label="Next slide"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
                }}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full !bg-black/65 !text-white backdrop-blur-sm hover:!bg-black"
              >
                ›
              </button>
            ) : null}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {slides.map((slide, idx) => (
                <span
                  key={slide.id}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    idx === slideIndex ? "bg-[#03bf93]" : "bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      <IgPostFooter
        postId={post.id}
        handle={syncedUsername}
        captionText={post.caption}
        baseLikes={post.likesCount}
        baseCommentsCount={post.commentsCount}
        igComments={post.comments}
        liked={liked}
        saved={saved}
        comments={comments}
        shareUrl={post.permalink}
        dateLabel={formatUtcDate(post.timestamp)}
        modalMedia={{
          kind: "photo",
          slides,
          alt: post.caption || "Instagram post",
          initialIndex: slideIndex,
        }}
        openCommentsRef={openCommentsRef}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Style Drop Post Card (Instagram Portrait Media Layout)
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
  onAddComment: (text: string, media?: LocalCommentMedia) => boolean;
}) {
  const postId = `style-${style.id}`;
  const [heartBurst, setHeartBurst] = useState(false);
  const openCommentsRef = useRef<(() => void) | null>(null);

  const handleDoubleClick = () => {
    if (!liked) onToggleLike();
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };
  const { handleClick, handleDouble, handleKeyDown } = useStageOpenHandlers(
    openCommentsRef,
    handleDoubleClick,
  );

  return (
    <article className="border-b border-zinc-200 pb-4 dark:border-white/10">
      {/* Compact IG Header */}
      <div className="flex items-center justify-between gap-3 px-3 pb-2.5 sm:px-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandAvatar />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                wearclassified
              </span>
              <FeedIcon
                name="verified"
                className="h-3.5 w-3.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <span className="text-zinc-400 dark:text-neutral-500">·</span>
              <span className="shrink-0 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
                {formatUtcDate(timestamp)}
              </span>
            </div>
            <p className="truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
              {style.code} · {style.statusLabel} · Dhaka
            </p>
          </div>
        </div>

        <Link
          href={`/drops/styles/${style.id}/`}
          aria-label={`Open ${style.title}`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <StoreIcon name="arrow-up-right" size={16} />
        </Link>
      </div>

      {/* Editorial Wide Media Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${style.title} full view with comments`}
        onClick={handleClick}
        onDoubleClick={handleDouble}
        onKeyDown={handleKeyDown}
        className="group/preview relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-zinc-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/60 sm:aspect-[16/10] sm:rounded-[10px] sm:border sm:border-zinc-200/80 dark:sm:border-white/10"
      >
        <Image
          src={style.backdrop}
          alt={style.backdropAlt}
          fill
          unoptimized
          sizes="(max-width: 767px) 100vw, 980px"
          className={`object-cover transition-transform duration-500 group-hover/preview:scale-[1.02] motion-reduce:transition-none ${
            style.backdropPosition ?? "object-center"
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
        />

        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#03bf93] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] motion-safe:animate-[cb-pop-in_0.28s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <FeedIcon name="heart-filled" className="h-20 w-20" />
          </span>
        ) : null}

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] !text-[#03bf93]">
              Launchpad · {style.code}
            </p>
            <p className="truncate font-serif text-[1.25rem] font-medium leading-tight !text-white">
              {style.title}
            </p>
          </div>
          <Link
            href={`/drops/styles/${style.id}/`}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 rounded-full !bg-white/95 px-3 py-1.5 font-sans text-[11px] font-semibold !text-black backdrop-blur-sm transition-colors hover:!bg-white"
          >
            View style
          </Link>
        </div>
      </div>

      <IgPostFooter
        postId={postId}
        handle="wearclassified"
        prefixItalic={style.tagline}
        captionText={style.synopsis}
        metaLine={style.fabricWeight}
        baseLikes={0}
        liked={liked}
        saved={saved}
        comments={comments}
        shareUrl={`/drops/styles/${style.id}/`}
        dateLabel={formatUtcDate(timestamp)}
        ctaHref={`/drops/styles/${style.id}/`}
        ctaLabel={`Explore ${style.code} · ${style.title.replace(/\.$/, "")}`}
        modalMedia={{
          kind: "style",
          backdrop: style.backdrop,
          backdropAlt: style.backdropAlt,
          code: style.code,
          title: style.title,
          href: `/drops/styles/${style.id}/`,
        }}
        openCommentsRef={openCommentsRef}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Local Note Post Card (Instagram-styled quote card, stored in browser only)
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
  onAddComment: (text: string, media?: LocalCommentMedia) => boolean;
  onDelete: () => void;
}) {
  const [heartBurst, setHeartBurst] = useState(false);
  const openCommentsRef = useRef<(() => void) | null>(null);
  const handleDoubleClick = () => {
    if (!liked) onToggleLike();
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };
  const { handleClick, handleDouble, handleKeyDown } = useStageOpenHandlers(
    openCommentsRef,
    handleDoubleClick,
  );

  return (
    <article className="border-b border-zinc-200 pb-4 dark:border-white/10">
      <div className="flex items-center justify-between gap-3 px-3 pb-2.5 sm:px-0">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#027559] font-sans text-[10px] font-bold uppercase !text-white dark:bg-[#03bf93] dark:!text-[#051410]">
            You
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sans text-[13.5px] font-semibold text-zinc-950 dark:text-white">
                you
              </span>
              <span className="text-zinc-400 dark:text-neutral-500">·</span>
              <span className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                Local note
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete local note"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <StoreIcon name="trash" size={14} />
        </button>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Open note full view with comments"
        onClick={handleClick}
        onDoubleClick={handleDouble}
        onKeyDown={handleKeyDown}
        className="relative flex min-h-[240px] cursor-pointer items-center justify-center border border-zinc-200 bg-zinc-50 px-8 py-12 text-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/60 dark:border-white/10 dark:bg-[#141414] sm:rounded-[10px]"
      >
        <p className="max-w-sm font-serif text-[1.4rem] leading-snug text-zinc-950 dark:text-white">
          &ldquo;{post.text}&rdquo;
        </p>
        {heartBurst ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#03bf93] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] motion-safe:animate-[cb-pop-in_0.28s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <FeedIcon name="heart-filled" className="h-20 w-20" />
          </span>
        ) : null}
      </div>

      <IgPostFooter
        postId={post.id}
        handle="you"
        metaLine="Saved locally"
        baseLikes={0}
        liked={liked}
        saved={saved}
        comments={comments}
        shareUrl="/streets/"
        dateLabel={formatUtcDate(post.createdAt)}
        modalMedia={{
          kind: "note",
          text: post.text,
        }}
        openCommentsRef={openCommentsRef}
        onToggleLike={onToggleLike}
        onToggleSave={onToggleSave}
        onAddComment={onAddComment}
      />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Main Instagram-style Street Feed Page (/streets/)
// ---------------------------------------------------------------------------
export function StreetsPage() {
  const currency = useCurrency();
  const profileAvatar = useSyncExternalStore(
    subscribeProfileAvatar,
    readProfileAvatarSnapshot,
    () => EMPTY_PROFILE_AVATAR,
  );
  const isLoggedIn = useSyncExternalStore(subscribeAuth, getIsLoggedIn, () => false);
  const { state, toggleLike, toggleSave, addComment, addLocalPost, removeLocalPost } =
    useStreetsFeedStore();
  const [tab, setTab] = useState<FeedTab>("all");
  const [sortBy, setSortBy] = useState<FeedSort>("latest");
  const [composerText, setComposerText] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const feedScrollRef = useRef<HTMLElement>(null);

  // Keep the outer window pinned at top on desktop so only the feed & sidebars scroll
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const resetWindowScroll = () => {
      if (mq.matches && window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };
    resetWindowScroll();
    mq.addEventListener("change", resetWindowScroll);
    return () => mq.removeEventListener("change", resetWindowScroll);
  }, []);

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

  const handleAddComment = useCallback(
    (postId: string, text: string, media?: LocalCommentMedia): boolean => {
      if (!isLoggedIn) {
        setLoginPromptOpen(true);
        return false;
      }
      return addComment(postId, text, media);
    },
    [addComment, isLoggedIn],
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
    () => syncedPosts.reduce((sum, p) => sum + p.views, 0),
    [],
  );
  const totalLikes = useMemo(
    () => syncedPosts.reduce((sum, p) => sum + p.likesCount, 0),
    [],
  );
  const totalComments = useMemo(
    () => syncedPosts.reduce((sum, p) => sum + p.commentsCount, 0),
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
      ...syncedPosts.map((post) => ({
        kind: "ig-post" as const,
        id: post.id,
        timestamp: post.timestamp ?? "",
        score: post.views + post.reach + post.likesCount * 10 + post.commentsCount * 15,
        post,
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
      if (tab === "posts") {
        return (
          entry.kind === "ig-post" &&
          (entry.post.mediaType === "IMAGE" || entry.post.mediaType === "CAROUSEL_ALBUM")
        );
      }
      if (tab === "reels") {
        return (
          entry.kind === "ig-post" &&
          (entry.post.mediaType === "REELS" || entry.post.mediaType === "VIDEO")
        );
      }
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
    <div className="streets-desktop-shell min-h-[calc(100dvh-72px)] w-full bg-[#ffffff] pb-16 pt-4 dark:bg-[#080808] sm:pt-6 lg:min-h-0 lg:pb-0 lg:pt-0">
      <div className="grid w-full gap-6 px-0 sm:px-6 lg:h-full lg:min-h-0 lg:grid-cols-[232px_minmax(0,1fr)_240px] lg:items-stretch lg:gap-0 lg:px-5 xl:grid-cols-[280px_minmax(0,1fr)_292px] xl:px-10 2xl:grid-cols-[316px_minmax(0,1fr)_328px] 2xl:px-14">
        {/* LEFT FIXED SIDEBAR (Facebook-style nav rail) */}
        <aside className="hidden lg:block lg:h-full lg:min-h-0 lg:overflow-y-auto scrollbar-hide lg:py-6">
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
                  { id: "all", label: "News Feed", count: syncedPosts.length + FEATURED_STYLE_POSTS.length + state.localPosts.length },
                  { id: "posts", label: "Posts", count: syncedImagePostsCount },
                  { id: "reels", label: "Reels", count: syncedReelsCount },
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
                        ? "border border-zinc-200/80 bg-zinc-50 text-[#027559] dark:border-white/10 dark:bg-[#1a1a1a] dark:text-[#03bf93]"
                        : "text-zinc-700 hover:bg-zinc-50/80 dark:text-neutral-300 dark:hover:bg-white/[0.05]"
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

        {/* CENTER INSTAGRAM-STYLE FEED STREAM */}
        <section
          ref={feedScrollRef}
          aria-label="Street news feed"
          className="scrollbar-hide min-w-0 lg:h-full lg:min-h-0 lg:w-full lg:overflow-y-auto lg:overscroll-contain lg:px-8 lg:pb-16 lg:pt-6 xl:px-12 2xl:px-14"
        >
          <div className="mx-auto w-full max-w-[780px] space-y-8 xl:max-w-[820px] 2xl:max-w-[980px]">
          {/* Mobile / Tablet header + filter pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-0 lg:hidden">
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

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto px-3 pb-1 sm:px-0 lg:hidden">
            {(
              [
                { id: "all", label: "Feed" },
                { id: "posts", label: "Posts" },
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

          {/* Instagram-style Circular Stories / Drop Rings Tray */}
          <div className="scrollbar-hide flex gap-4 overflow-x-auto px-3 pb-1 pt-0.5 sm:gap-5 sm:px-0 lg:justify-between lg:gap-6">
            {/* First Ring: New Note / Composer Trigger */}
            <button
              type="button"
              onClick={() => requireLogin(() => setComposerOpen((prev) => !prev))}
              className="group/note flex shrink-0 cursor-pointer flex-col items-center gap-2"
            >
              <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full border border-dashed border-zinc-300 p-[3px] transition-colors group-hover/note:border-[#027559] dark:border-white/25 dark:group-hover/note:border-[#03bf93] sm:h-[80px] sm:w-[80px]">
                <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-zinc-100 font-serif text-[18px] italic text-zinc-800 dark:bg-[#141414] dark:text-white">
                  {isLoggedIn && profileAvatar.avatarUrl ? (
                    <Image
                      src={profileAvatar.avatarUrl}
                      alt={profileAvatar.displayName}
                      fill
                      unoptimized
                      sizes="74px"
                      className="object-cover"
                    />
                  ) : isLoggedIn ? (
                    profileAvatar.initials
                  ) : (
                    "C."
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#027559] !text-white dark:border-[#080808] dark:bg-[#03bf93] dark:!text-black"
                >
                  <StoreIcon name={composerOpen ? "close" : "plus"} size={11} />
                </span>
              </span>
              <span className="max-w-[88px] truncate font-sans text-[11.5px] text-zinc-600 dark:text-neutral-300 sm:max-w-[96px]">
                Your note
              </span>
            </button>

            {styleProfiles.map((style) => (
              <Link
                key={style.id}
                href={`/drops/styles/${style.id}/`}
                className="group/story flex shrink-0 flex-col items-center gap-2"
              >
                <span className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-tr from-[#027559] via-[#03bf93] to-zinc-900 p-[2.5px] transition-transform duration-200 group-hover/story:scale-[1.04] dark:to-white sm:h-[80px] sm:w-[80px]">
                  <span className="relative h-full w-full overflow-hidden rounded-full border-[2.5px] border-white bg-zinc-900 dark:border-[#080808]">
                    <Image
                      src={style.poster}
                      alt={style.posterAlt}
                      fill
                      unoptimized
                      sizes="74px"
                      className={`object-cover ${style.posterPosition ?? "object-top"}`}
                    />
                  </span>
                </span>
                <span className="max-w-[88px] truncate font-sans text-[11.5px] text-zinc-800 dark:text-neutral-200 sm:max-w-[96px]">
                  {style.title.replace(/\.$/, "")}
                </span>
              </Link>
            ))}
          </div>

          {/* Expandable Minimal Note Composer (opens from "Your note" ring) */}
          {composerOpen ? (
            <div className="mx-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-white/12 dark:bg-[#141414] sm:mx-0">
              <form onSubmit={handleComposerSubmit} className="space-y-3">
                <label htmlFor="street-composer" className="sr-only">
                  Write a local feed note
                </label>
                <textarea
                  id="street-composer"
                  rows={2}
                  autoFocus
                  value={composerText}
                  onChange={(event) => setComposerText(event.target.value)}
                  placeholder="Share a style note or fit check (saved locally)..."
                  className="w-full resize-none rounded-xl border border-zinc-200 bg-white p-3 font-sans text-[13.5px] text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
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
                      className="h-8 cursor-pointer rounded-full border border-zinc-300 px-3.5 font-sans text-[12px] font-semibold text-zinc-700 dark:border-white/15 dark:text-neutral-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!composerText.trim()}
                      className="h-8 cursor-pointer rounded-full !bg-black px-4 font-sans text-[12px] font-semibold !text-white disabled:cursor-not-allowed disabled:opacity-40 dark:!bg-white dark:!text-black"
                    >
                      Share
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : null}

          {/* Posts Stream */}
          {feedEntries.length > 0 ? (
            <div className="space-y-6">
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
                      onAddComment={(text, media) => handleAddComment(entry.id, text, media)}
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
                      onAddComment={(text, media) => handleAddComment(entry.id, text, media)}
                    />
                  );
                }
                if (entry.post.mediaType === "REELS" || entry.post.mediaType === "VIDEO") {
                  return (
                    <ReelFeedCard
                      key={entry.id}
                      post={entry.post}
                      liked={state.likedIds.includes(entry.id)}
                      saved={state.savedIds.includes(entry.id)}
                      comments={state.comments[entry.id] ?? []}
                      onToggleLike={() => requireLogin(() => toggleLike(entry.id))}
                      onToggleSave={() => requireLogin(() => toggleSave(entry.id))}
                      onAddComment={(text, media) => handleAddComment(entry.id, text, media)}
                    />
                  );
                }
                return (
                  <InstagramPhotoCard
                    key={entry.id}
                    post={entry.post}
                    liked={state.likedIds.includes(entry.id)}
                    saved={state.savedIds.includes(entry.id)}
                    comments={state.comments[entry.id] ?? []}
                    onToggleLike={() => requireLogin(() => toggleLike(entry.id))}
                    onToggleSave={() => requireLogin(() => toggleSave(entry.id))}
                    onAddComment={(text, media) => handleAddComment(entry.id, text, media)}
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
        <aside className="hidden lg:block lg:h-full lg:min-h-0 lg:overflow-y-auto scrollbar-hide lg:py-6">
          <div className="space-y-5">
            {/* Real synced feed snapshot */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-[#141414]">
              <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                Feed Snapshot
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="font-serif text-[1.45rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                    {syncedPosts.length}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                    Posts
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
                <div>
                  <p className="font-serif text-[1.45rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                    {formatCompactCount(totalComments)}
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                    Comments
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-zinc-100 pt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-400 dark:border-white/8 dark:text-neutral-500">
                {formatCompactCount(totalViews)} reel views · Synced {syncedDateLabel}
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
          data-login-prompt-modal="true"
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
