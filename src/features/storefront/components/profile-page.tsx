"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { LoginForm } from "@/features/auth/components/login-form";
import { getIsLoggedIn, setLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { compressAvatarFile } from "@/features/auth/profile-avatar";
import { applyTheme, getStoredTheme, type ThemePreference } from "@/lib/theme";
import {
  formatCurrencyPrice,
  setCurrency,
  useCurrency,
} from "../currency";
import { storeProducts, type StoreProduct } from "../data/catalog";
import reelsData from "../data/instagram-reels.json";
import { styleProfiles, type StyleProfile } from "../data/styles";
import { useStorefrontCart } from "../hooks/use-storefront-cart";
import { useStorefrontWishlist } from "../hooks/use-storefront-wishlist";
import { StoreIcon } from "./store-icon";

// ---------------------------------------------------------------------------
// Types & shared localStorage stores (SSR-safe)
// ---------------------------------------------------------------------------
type ProfileTab = "posts" | "saved" | "liked" | "store" | "settings";
type SavedFilter = "all" | "pieces" | "feed";

type LocalProfile = {
  displayName: string;
  handle: string;
  bio: string;
  city: string;
  preferredSize: string;
  avatarUrl: string;
};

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

type FeedStoreState = {
  likedIds: string[];
  savedIds: string[];
  comments: Record<string, LocalComment[]>;
  localPosts: LocalPost[];
};

type FeedPreviewItem =
  | { kind: "local"; id: string; post: LocalPost; commentCount: number }
  | { kind: "reel"; id: string; reel: InstagramReel; commentCount: number }
  | { kind: "style"; id: string; style: StyleProfile; commentCount: number };

const PROFILE_STORAGE_KEY = "classified.profile.v1";
const PROFILE_EVENT = "classified-profile-change";
const DEFAULT_PROFILE: LocalProfile = {
  displayName: "",
  handle: "",
  bio: "",
  city: "",
  preferredSize: "L",
  avatarUrl: "",
};
const SIZE_OPTIONS = ["M", "L", "XL", "2XL", "3XL", "4XL"] as const;
const FREE_DELIVERY_THRESHOLD_BDT = 5000;

const WATCHLIST_KEY = "classified.styleWatchlist.v1";
const WATCHLIST_EVENT = "classified-style-watchlist-change";
const EMPTY_WATCHLIST: string[] = [];

const FEED_STORAGE_KEY = "classified.streetsFeed.v1";
const FEED_EVENT = "classified-streets-feed-change";
const EMPTY_FEED_STORE: FeedStoreState = {
  likedIds: [],
  savedIds: [],
  comments: {},
  localPosts: [],
};

const ALL_REELS = ((reelsData.reels as InstagramReel[]) ?? []).filter(Boolean);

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

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(count);
}

let cachedProfileRaw: string | null = null;
let cachedProfile: LocalProfile = DEFAULT_PROFILE;

function readProfileSnapshot(): LocalProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedProfileRaw) return cachedProfile;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfile = DEFAULT_PROFILE;
      return DEFAULT_PROFILE;
    }
    const parsed = JSON.parse(raw) as Partial<LocalProfile>;
    cachedProfile = {
      displayName: typeof parsed.displayName === "string" ? parsed.displayName : "",
      handle: typeof parsed.handle === "string" ? parsed.handle : "",
      bio: typeof parsed.bio === "string" ? parsed.bio : "",
      city: typeof parsed.city === "string" ? parsed.city : "",
      preferredSize:
        typeof parsed.preferredSize === "string" &&
        SIZE_OPTIONS.includes(parsed.preferredSize as (typeof SIZE_OPTIONS)[number])
          ? parsed.preferredSize
          : "L",
      avatarUrl:
        typeof parsed.avatarUrl === "string" &&
        (parsed.avatarUrl.startsWith("data:image/") || parsed.avatarUrl.startsWith("/"))
          ? parsed.avatarUrl
          : "",
    };
    return cachedProfile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

function writeProfileSnapshot(next: LocalProfile) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(PROFILE_STORAGE_KEY, raw);
    cachedProfileRaw = raw;
    cachedProfile = next;
    window.dispatchEvent(new Event(PROFILE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeProfile(callback: () => void) {
  window.addEventListener(PROFILE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PROFILE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

let cachedWatchlistRaw: string | null = null;
let cachedWatchlist: string[] = EMPTY_WATCHLIST;

function readWatchlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_WATCHLIST;
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (raw === cachedWatchlistRaw) return cachedWatchlist;
    cachedWatchlistRaw = raw;
    if (!raw) {
      cachedWatchlist = EMPTY_WATCHLIST;
      return EMPTY_WATCHLIST;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedWatchlist = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_WATCHLIST;
    return cachedWatchlist;
  } catch {
    return EMPTY_WATCHLIST;
  }
}

function removeWatchlistId(styleId: string) {
  if (typeof window === "undefined") return;
  try {
    const next = readWatchlistSnapshot().filter((id) => id !== styleId);
    const raw = JSON.stringify(next);
    window.localStorage.setItem(WATCHLIST_KEY, raw);
    cachedWatchlistRaw = raw;
    cachedWatchlist = next;
    window.dispatchEvent(new Event(WATCHLIST_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeWatchlist(callback: () => void) {
  window.addEventListener(WATCHLIST_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(WATCHLIST_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

let cachedFeedRaw: string | null = null;
let cachedFeedStore: FeedStoreState = EMPTY_FEED_STORE;

function readFeedStore(): FeedStoreState {
  if (typeof window === "undefined") return EMPTY_FEED_STORE;
  try {
    const raw = window.localStorage.getItem(FEED_STORAGE_KEY);
    if (raw === cachedFeedRaw) return cachedFeedStore;
    cachedFeedRaw = raw;
    if (!raw) {
      cachedFeedStore = EMPTY_FEED_STORE;
      return EMPTY_FEED_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<FeedStoreState>;
    cachedFeedStore = {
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
    return cachedFeedStore;
  } catch {
    return EMPTY_FEED_STORE;
  }
}

function writeFeedStore(next: FeedStoreState) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(FEED_STORAGE_KEY, raw);
    cachedFeedRaw = raw;
    cachedFeedStore = next;
    window.dispatchEvent(new Event(FEED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function addLocalStreetPost(text: string): LocalPost | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const cur = readFeedStore();
  const post: LocalPost = {
    id: `local-${Date.now()}`,
    text: trimmed,
    createdAt: new Date().toISOString(),
  };
  writeFeedStore({
    ...cur,
    localPosts: [post, ...cur.localPosts],
  });
  return post;
}

function deleteLocalStreetPost(postId: string) {
  const cur = readFeedStore();
  const restComments = { ...cur.comments };
  delete restComments[postId];
  writeFeedStore({
    ...cur,
    comments: restComments,
    localPosts: cur.localPosts.filter((p) => p.id !== postId),
    likedIds: cur.likedIds.filter((id) => id !== postId),
    savedIds: cur.savedIds.filter((id) => id !== postId),
  });
}

function toggleFeedLike(id: string) {
  const cur = readFeedStore();
  const exists = cur.likedIds.includes(id);
  writeFeedStore({
    ...cur,
    likedIds: exists ? cur.likedIds.filter((x) => x !== id) : [...cur.likedIds, id],
  });
}

function toggleFeedSave(id: string) {
  const cur = readFeedStore();
  const exists = cur.savedIds.includes(id);
  writeFeedStore({
    ...cur,
    savedIds: exists ? cur.savedIds.filter((x) => x !== id) : [...cur.savedIds, id],
  });
}

function subscribeFeedStore(callback: () => void) {
  window.addEventListener(FEED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(FEED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readThemeSnapshot(): ThemePreference {
  if (typeof document === "undefined") return "light";
  const stored = getStoredTheme();
  if (stored) return stored;
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("storage", callback);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", callback);
  };
}

function validateHandle(raw: string): string | null {
  const trimmed = raw.trim().replace(/^@+/, "");
  if (!trimmed) return null;
  if (/\s/.test(trimmed)) return "Spaces aren't allowed in handles.";
  if (trimmed.length < 3 || trimmed.length > 20) return "Use 3–20 characters for your handle.";
  if (/^[._]|[._]$/.test(trimmed)) return "Can't start or end with a dot or underscore.";
  if (/[._]{2}/.test(trimmed)) return "Avoid consecutive dots or underscores.";
  if (!/^[a-zA-Z0-9._]+$/.test(trimmed)) return "Use letters, numbers, single . or _ only.";
  return null;
}

function subscribeNever() {
  return () => {};
}

// ---------------------------------------------------------------------------
// Minimal Inline Icons for IG-Style Tab Bar
// ---------------------------------------------------------------------------
function TabGridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}

function TabBookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M6 3h12v18l-6-4-6 4V3Z" strokeLinejoin="round" />
    </svg>
  );
}

function TabSlidersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
      <circle cx="9" cy="6" r="2" fill="currentColor" />
      <circle cx="16" cy="12" r="2" fill="currentColor" />
      <circle cx="10" cy="18" r="2" fill="currentColor" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Instagram-Inspired Unified Profile Page (Newsfeed + Store)
// ---------------------------------------------------------------------------
export function ProfilePage() {
  const isHydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const isLoggedIn = useSyncExternalStore(subscribeAuth, getIsLoggedIn, () => false);
  const profile = useSyncExternalStore(subscribeProfile, readProfileSnapshot, () => DEFAULT_PROFILE);
  const watchlistIds = useSyncExternalStore(
    subscribeWatchlist,
    readWatchlistSnapshot,
    () => EMPTY_WATCHLIST,
  );
  const feedStore = useSyncExternalStore(
    subscribeFeedStore,
    readFeedStore,
    () => EMPTY_FEED_STORE,
  );
  const theme = useSyncExternalStore(subscribeTheme, readThemeSnapshot, () => "light");
  const currency = useCurrency();
  const { wishlist, toggleWishlist } = useStorefrontWishlist();
  const { cartLines, cartCount, changeQuantity, removeItem, clearCart } = useStorefrontCart();

  const [activeTab, setActiveTab] = useState<ProfileTab>("posts");
  const [savedFilter, setSavedFilter] = useState<SavedFilter>("all");

  // Modals
  const [editOpen, setEditOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedFeedItem, setSelectedFeedItem] = useState<FeedPreviewItem | null>(null);

  // Edit Profile draft
  const [draftName, setDraftName] = useState("");
  const [draftHandle, setDraftHandle] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [draftCity, setDraftCity] = useState("");
  const [draftSize, setDraftSize] = useState("L");
  const [draftAvatarUrl, setDraftAvatarUrl] = useState("");
  const [profileError, setProfileError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // New Note composer
  const [noteText, setNoteText] = useState("");
  const [confirmClearBag, setConfirmClearBag] = useState(false);
  const [confirmResetProfile, setConfirmResetProfile] = useState(false);

  const savedProducts = useMemo<StoreProduct[]>(
    () => storeProducts.filter((product) => wishlist.has(product.id)),
    [wishlist],
  );
  const watchedStyles = useMemo<StyleProfile[]>(
    () => styleProfiles.filter((style) => watchlistIds.includes(style.id)),
    [watchlistIds],
  );

  // Build lookup map of every real Feed entry (local notes + reels + style posts)
  const feedLookup = useMemo(() => {
    const map = new Map<string, FeedPreviewItem>();
    for (const post of feedStore.localPosts) {
      map.set(post.id, {
        kind: "local",
        id: post.id,
        post,
        commentCount: (feedStore.comments[post.id] ?? []).length,
      });
    }
    for (const reel of ALL_REELS) {
      map.set(reel.id, {
        kind: "reel",
        id: reel.id,
        reel,
        commentCount: (feedStore.comments[reel.id] ?? []).length,
      });
    }
    for (const style of styleProfiles) {
      const id = `style-${style.id}`;
      map.set(id, {
        kind: "style",
        id,
        style,
        commentCount: (feedStore.comments[id] ?? []).length,
      });
    }
    return map;
  }, [feedStore.comments, feedStore.localPosts]);

  const savedFeedItems = useMemo<FeedPreviewItem[]>(
    () =>
      feedStore.savedIds
        .map((id) => feedLookup.get(id))
        .filter((item): item is FeedPreviewItem => Boolean(item)),
    [feedLookup, feedStore.savedIds],
  );

  const likedFeedItems = useMemo<FeedPreviewItem[]>(
    () =>
      feedStore.likedIds
        .map((id) => feedLookup.get(id))
        .filter((item): item is FeedPreviewItem => Boolean(item)),
    [feedLookup, feedStore.likedIds],
  );

  const totalSavedCount = savedProducts.length + savedFeedItems.length;

  const bagSubtotalBDT = useMemo(
    () => cartLines.reduce((sum, line) => sum + (line.product.price ?? 0) * line.quantity, 0),
    [cartLines],
  );
  const deliveryRemainingBDT = Math.max(0, FREE_DELIVERY_THRESHOLD_BDT - bagSubtotalBDT);
  const deliveryProgressPct = Math.min(100, (bagSubtotalBDT / FREE_DELIVERY_THRESHOLD_BDT) * 100);

  const anyModalOpen = editOpen || composerOpen || Boolean(selectedFeedItem);

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selectedFeedItem) {
        setSelectedFeedItem(null);
      } else if (composerOpen) {
        setComposerOpen(false);
      } else if (editOpen) {
        setEditOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anyModalOpen, composerOpen, editOpen, selectedFeedItem]);

  const openEditProfile = () => {
    setDraftName(profile.displayName);
    setDraftHandle(profile.handle);
    setDraftBio(profile.bio);
    setDraftCity(profile.city);
    setDraftSize(profile.preferredSize);
    setDraftAvatarUrl(profile.avatarUrl);
    setProfileError(null);
    setEditOpen(true);
  };

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressAvatarFile(file);
      setDraftAvatarUrl(dataUrl);
      setProfileError(null);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not load image.");
    }
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedHandle = draftHandle.trim().replace(/^@+/, "").toLowerCase();
    const handleErr = validateHandle(cleanedHandle);
    if (handleErr) {
      setProfileError(handleErr);
      return;
    }
    setProfileError(null);
    writeProfileSnapshot({
      displayName: draftName.trim().slice(0, 48),
      handle: cleanedHandle,
      bio: draftBio.trim().slice(0, 140),
      city: draftCity.trim().slice(0, 48),
      preferredSize: draftSize,
      avatarUrl: draftAvatarUrl,
    });
    setEditOpen(false);
  };

  const handlePublishNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!addLocalStreetPost(noteText)) return;
    setNoteText("");
    setComposerOpen(false);
    setActiveTab("posts");
  };

  const displayHandle = profile.handle ? profile.handle : "member.preview";
  const displayName = profile.displayName.trim() || "Classified Member";
  const initials = (profile.displayName.trim() || profile.handle.trim() || "C")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "posts", label: "Posts", icon: <TabGridIcon />, count: feedStore.localPosts.length },
    { id: "saved", label: "Saved", icon: <TabBookmarkIcon />, count: totalSavedCount },
    { id: "liked", label: "Liked", icon: <StoreIcon name="heart" size={14} />, count: likedFeedItems.length },
    { id: "store", label: "Store", icon: <StoreIcon name="bag" size={14} />, count: cartCount },
    { id: "settings", label: "Settings", icon: <TabSlidersIcon /> },
  ];

  const activeModalFeedItem = selectedFeedItem
    ? feedLookup.get(selectedFeedItem.id) ?? selectedFeedItem
    : null;

  if (!isHydrated) {
    return (
      <div
        aria-busy="true"
        className="min-h-[calc(100dvh-72px)] w-full bg-[#ffffff] dark:bg-[#080808]"
      />
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[calc(100dvh-72px)] w-full items-center justify-center bg-[#ffffff] px-5 py-10 text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5] sm:px-8 sm:py-14">
        <div className="flex w-full max-w-md justify-center">
          <LoginForm
            onLoginSuccess={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] w-full bg-[#ffffff] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]">
      <div className="mx-auto w-full max-w-[960px] px-4 pb-20 pt-6 sm:px-6 sm:pt-10 lg:pb-24 lg:pt-12">
        {/* Classic Instagram Profile Header */}
        <section className="pb-8 sm:pb-10">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5 gap-y-4 sm:gap-x-12 md:gap-x-16">
            {/* Circular Avatar */}
            <button
              type="button"
              onClick={openEditProfile}
              aria-label="Edit profile avatar and details"
              className={`group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-full p-[3px] transition-transform duration-200 active:scale-95 sm:h-36 sm:w-36 md:h-40 md:w-40 ${
                isLoggedIn
                  ? "bg-gradient-to-tr from-[#027559] via-[#03bf93] to-zinc-900 dark:to-white"
                  : "border border-[#DEDCD5] dark:border-white/20"
              }`}
            >
              <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white !bg-black font-serif text-[1.75rem] italic leading-none !text-white transition-opacity group-hover:opacity-90 dark:border-[#080808] dark:!bg-[#141414] sm:text-[3.1rem]">
                {profile.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={`${displayName} profile photo`}
                    fill
                    unoptimized
                    sizes="160px"
                    className="object-cover"
                  />
                ) : (
                  initials || "C"
                )}
              </span>
            </button>

            {/* Right — Handle, Actions, Stats & Desktop Bio */}
            <div className="min-w-0 pt-0.5 sm:pt-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <h1 className="truncate font-sans text-[1.25rem] font-semibold tracking-[-0.015em] text-zinc-950 dark:text-white sm:text-[1.45rem]">
                    @{displayHandle}
                  </h1>
                  {isLoggedIn ? (
                    <span
                      title="Signed in (local preview)"
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#027559] text-white dark:bg-[#03bf93] dark:text-black"
                    >
                      <StoreIcon name="check" size={10} />
                    </span>
                  ) : null}
                </div>

                {/* Desktop Action Buttons */}
                <div className="hidden flex-wrap items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={openEditProfile}
                    className="h-8 cursor-pointer rounded-lg border border-[#DEDCD5] bg-transparent px-4 font-sans text-[12.5px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-50 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
                  >
                    Edit profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerOpen(true)}
                    className="h-8 cursor-pointer rounded-lg !bg-black px-4 font-sans text-[12.5px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                  >
                    New post
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoggedIn(false)}
                    className="h-8 cursor-pointer rounded-lg border border-[#DEDCD5] px-3.5 font-sans text-[12.5px] font-medium text-zinc-600 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                  >
                    Sign out
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    aria-label="Profile settings"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <TabSlidersIcon />
                  </button>
                </div>
              </div>

              {/* Mobile Stat Row (compact inline like IG) */}
              <div className="mt-4 flex items-center gap-5 sm:mt-5 sm:gap-9">
                {[
                  { label: "posts", count: feedStore.localPosts.length, tab: "posts" as const },
                  { label: "saved", count: totalSavedCount, tab: "saved" as const },
                  { label: "watching", count: watchedStyles.length, tab: "store" as const },
                  { label: "bag", count: cartCount, tab: "store" as const },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="flex cursor-pointer flex-col items-start text-left transition-opacity hover:opacity-70 sm:flex-row sm:items-baseline sm:gap-1.5"
                  >
                    <span className="font-sans text-[15px] font-semibold tabular-nums text-zinc-950 dark:text-white sm:text-[16px]">
                      {stat.count}
                    </span>
                    <span className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400 sm:text-[14px]">
                      {stat.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Desktop Bio */}
              <div className="mt-5 hidden sm:block">
                <p className="font-serif text-[1.25rem] font-medium leading-snug text-zinc-950 dark:text-white">
                  {displayName}
                </p>
                <p className="mt-1 max-w-lg font-sans text-[13.5px] leading-relaxed text-zinc-700 dark:text-neutral-300">
                  {profile.bio
                    ? profile.bio
                    : "Unified Classified. profile for your Street notes, saved reels, bookmarked drops, and preview bag."}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 dark:text-neutral-500">
                  <span>{isLoggedIn ? "Signed In · Preview" : "Guest Preview"}</span>
                  {profile.city ? <span>· {profile.city}</span> : null}
                  <span>· Size {profile.preferredSize}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Bio + Action Row */}
          <div className="mt-4 sm:hidden">
            <p className="font-serif text-[1.15rem] font-medium text-zinc-950 dark:text-white">
              {displayName}
            </p>
            <p className="mt-0.5 font-sans text-[13px] leading-relaxed text-zinc-700 dark:text-neutral-300">
              {profile.bio
                ? profile.bio
                : "Your unified space for Street notes, saved reels, drops, and your preview bag."}
            </p>
            <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400 dark:text-neutral-500">
              {isLoggedIn ? "Signed In · Preview" : "Guest Preview"}
              {profile.city ? ` · ${profile.city}` : ""} · Size {profile.preferredSize}
            </p>
            <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
              <button
                type="button"
                onClick={openEditProfile}
                className="h-9 cursor-pointer rounded-lg border border-[#DEDCD5] bg-transparent font-sans text-[12.5px] font-semibold text-zinc-950 dark:border-white/15 dark:text-white"
              >
                Edit profile
              </button>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="h-9 cursor-pointer rounded-lg !bg-black font-sans text-[12.5px] font-semibold !text-white dark:!bg-white dark:!text-black"
              >
                New post
              </button>
              <button
                type="button"
                onClick={() => setLoggedIn(false)}
                className="h-9 cursor-pointer rounded-lg border border-[#DEDCD5] px-3 font-sans text-[12px] font-medium text-zinc-600 dark:border-white/15 dark:text-neutral-300"
              >
                Out
              </button>
            </div>
          </div>

          {/* Instagram-Style Highlights Tray (Compose + Watchlist + Store/Streets) */}
          <div className="scrollbar-hide mt-7 flex items-start gap-4 overflow-x-auto pb-1 sm:mt-9 sm:gap-7">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="group flex shrink-0 cursor-pointer flex-col items-center gap-2"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#DEDCD5] bg-zinc-50/70 text-zinc-700 transition-colors group-hover:border-zinc-950 group-hover:text-zinc-950 dark:border-white/15 dark:bg-white/[0.03] dark:text-neutral-300 dark:group-hover:border-white dark:group-hover:text-white sm:h-[76px] sm:w-[76px]">
                <StoreIcon name="plus" size={22} />
              </span>
              <span className="max-w-[74px] truncate font-sans text-[11px] font-medium text-zinc-700 dark:text-neutral-300">
                New
              </span>
            </button>

            {watchedStyles.slice(0, 6).map((style) => (
              <Link
                key={style.id}
                href={`/drops/styles/${style.id}/`}
                className="group flex shrink-0 flex-col items-center gap-2"
              >
                <span className="relative h-16 w-16 rounded-full border border-[#027559]/60 p-[2.5px] transition-transform duration-200 group-hover:scale-[1.03] dark:border-[#03bf93]/60 sm:h-[76px] sm:w-[76px]">
                  <span className="relative block h-full w-full overflow-hidden rounded-full bg-zinc-900">
                    <Image
                      src={style.poster}
                      alt={style.posterAlt}
                      fill
                      sizes="76px"
                      className="object-cover"
                    />
                  </span>
                </span>
                <span className="max-w-[74px] truncate font-sans text-[11px] font-medium text-zinc-700 dark:text-neutral-300">
                  {style.code}
                </span>
              </Link>
            ))}

            <Link href="/streets/" className="group flex shrink-0 flex-col items-center gap-2">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#DEDCD5] bg-white text-zinc-800 transition-colors group-hover:border-zinc-950 dark:border-white/15 dark:bg-[#141414] dark:text-neutral-200 dark:group-hover:border-white sm:h-[76px] sm:w-[76px]">
                <StoreIcon name="streets" size={20} />
              </span>
              <span className="max-w-[74px] truncate font-sans text-[11px] font-medium text-zinc-700 dark:text-neutral-300">
                Streets
              </span>
            </Link>

            <Link href="/shop/" className="group flex shrink-0 flex-col items-center gap-2">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#DEDCD5] bg-white text-zinc-800 transition-colors group-hover:border-zinc-950 dark:border-white/15 dark:bg-[#141414] dark:text-neutral-200 dark:group-hover:border-white sm:h-[76px] sm:w-[76px]">
                <StoreIcon name="store" size={20} />
              </span>
              <span className="max-w-[74px] truncate font-sans text-[11px] font-medium text-zinc-700 dark:text-neutral-300">
                Store
              </span>
            </Link>

            <Link href="/drops/calendar/" className="group flex shrink-0 flex-col items-center gap-2">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#DEDCD5] bg-white text-zinc-800 transition-colors group-hover:border-zinc-950 dark:border-white/15 dark:bg-[#141414] dark:text-neutral-200 dark:group-hover:border-white sm:h-[76px] sm:w-[76px]">
                <StoreIcon name="calendar" size={20} />
              </span>
              <span className="max-w-[74px] truncate font-sans text-[11px] font-medium text-zinc-700 dark:text-neutral-300">
                Drops
              </span>
            </Link>
          </div>
        </section>

        {/* Instagram Top-Border Tab Bar */}
        <nav
          role="tablist"
          aria-label="Profile tabs"
          className="scrollbar-hide flex items-center justify-between border-t border-[#DEDCD5] dark:border-white/12 sm:justify-center sm:gap-10"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative -mt-px flex shrink-0 cursor-pointer items-center gap-1.5 border-t-[1.5px] px-2 py-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors sm:px-1 sm:py-4 ${
                  isActive
                    ? "border-zinc-950 text-zinc-950 dark:border-white dark:text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-950 dark:text-neutral-500 dark:hover:text-white"
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                {typeof tab.count === "number" && tab.count > 0 ? (
                  <span
                    className={`hidden text-[9px] tabular-nums sm:inline ${
                      isActive ? "text-[#027559] dark:text-[#03bf93]" : "text-zinc-400 dark:text-neutral-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Tab Content */}
        <div className="pt-2 sm:pt-4">
          {/* 1. POSTS — 3-Column IG Mosaic of User's Local Street Notes */}
          {activeTab === "posts" ? (
            feedStore.localPosts.length === 0 ? (
              <ProfileEmptyState
                icon={<TabGridIcon />}
                title="Share your first note"
                body="Posts you publish here sync straight with the Streets feed locally in your browser."
                ctaLabel="Write a post"
                onClick={() => setComposerOpen(true)}
              />
            ) : (
              <div className="grid grid-cols-3 gap-[3px] sm:gap-1.5">
                {feedStore.localPosts.map((post) => {
                  const liked = feedStore.likedIds.includes(post.id);
                  const commentCount = (feedStore.comments[post.id] ?? []).length;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() =>
                        setSelectedFeedItem({ kind: "local", id: post.id, post, commentCount })
                      }
                      className="group relative flex aspect-square w-full cursor-pointer flex-col justify-between overflow-hidden bg-zinc-950 p-3 text-left text-white transition-opacity hover:opacity-95 dark:bg-[#141414] sm:p-5"
                    >
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-[#03bf93] sm:text-[9.5px]">
                        Note
                      </span>
                      <p className="line-clamp-4 font-serif text-[0.95rem] leading-[1.25] text-white sm:text-[1.35rem]">
                        {post.text}
                      </p>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/50 sm:text-[9.5px]">
                        {formatUtcDate(post.createdAt)}
                      </span>
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 bg-black/55 font-mono text-[11px] font-semibold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                        <span>{liked ? "♥ 1" : "♥ 0"}</span>
                        <span>💬 {commentCount}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )
          ) : null}

          {/* 2. SAVED — Unified Store Wishlist + Saved Feed Hub */}
          {activeTab === "saved" ? (
            <div>
              <div className="mb-4 flex items-center justify-between gap-3 py-2">
                <div className="flex items-center gap-2">
                  {(
                    [
                      { id: "all", label: `All (${totalSavedCount})` },
                      { id: "pieces", label: `Pieces (${savedProducts.length})` },
                      { id: "feed", label: `Feed (${savedFeedItems.length})` },
                    ] as const
                  ).map((pill) => {
                    const active = savedFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setSavedFilter(pill.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                          active
                            ? "!border-black !bg-black !text-white dark:!border-white dark:!bg-white dark:!text-black"
                            : "border-[#DEDCD5] text-zinc-600 hover:border-zinc-950 dark:border-white/15 dark:text-neutral-400 dark:hover:border-white"
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400 dark:text-neutral-500 sm:inline">
                  Only visible to you
                </span>
              </div>

              {(savedFilter === "all" && totalSavedCount === 0) ||
              (savedFilter === "pieces" && savedProducts.length === 0) ||
              (savedFilter === "feed" && savedFeedItems.length === 0) ? (
                <ProfileEmptyState
                  icon={<TabBookmarkIcon />}
                  title="Nothing saved yet"
                  body="Save pieces from the Store or bookmark reels and style drops on Streets — everything collects right here."
                  href={savedFilter === "feed" ? "/streets/" : "/shop/"}
                  ctaLabel={savedFilter === "feed" ? "Open Streets" : "Browse Store"}
                />
              ) : (
                <div className="grid grid-cols-3 gap-[3px] sm:gap-1.5">
                  {savedFilter !== "feed"
                    ? savedProducts.map((product) => (
                        <div
                          key={`piece-${product.id}`}
                          className="group relative aspect-[4/5] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900"
                        >
                          <Link href={`/product/${product.id}/`} className="block h-full w-full">
                            <Image
                              src={product.image}
                              alt={product.imageAlt}
                              fill
                              sizes="(max-width: 640px) 33vw, 315px"
                              className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="pointer-events-none absolute left-2 top-2 rounded-sm !bg-black/75 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] !text-white backdrop-blur-sm">
                              Piece
                            </span>
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:p-3">
                              <p className="truncate font-sans text-[12px] font-semibold">
                                {product.name}
                              </p>
                              <p className="font-mono text-[10px] text-white/80">
                                {product.comingSoon || typeof product.price !== "number"
                                  ? "Coming soon"
                                  : formatCurrencyPrice(product.price, currency)}
                              </p>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            aria-label={`Unsave ${product.name}`}
                            className="absolute right-2 top-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black group-hover:opacity-100"
                          >
                            <StoreIcon name="close" size={12} />
                          </button>
                        </div>
                      ))
                    : null}

                  {savedFilter !== "pieces"
                    ? savedFeedItems.map((item) => (
                        <FeedGridTile
                          key={`feed-${item.id}`}
                          item={item}
                          badge="Saved"
                          onOpen={() => setSelectedFeedItem(item)}
                        />
                      ))
                    : null}
                </div>
              )}
            </div>
          ) : null}

          {/* 3. LIKED — Real Liked Reels, Notes & Style Drops */}
          {activeTab === "liked" ? (
            likedFeedItems.length === 0 ? (
              <ProfileEmptyState
                icon={<StoreIcon name="heart" size={18} />}
                title="No liked posts yet"
                body="Tap the heart on reels, notes, or style drops in the Streets feed to keep them here."
                href="/streets/"
                ctaLabel="Explore Streets"
              />
            ) : (
              <div className="grid grid-cols-3 gap-[3px] sm:gap-1.5">
                {likedFeedItems.map((item) => (
                  <FeedGridTile
                    key={`liked-${item.id}`}
                    item={item}
                    badge={item.kind === "reel" ? "Reel" : item.kind === "style" ? "Style" : "Note"}
                    onOpen={() => setSelectedFeedItem(item)}
                  />
                ))}
              </div>
            )
          ) : null}

          {/* 4. STORE — Bag, Watchlist & Honest Orders Status */}
          {activeTab === "store" ? (
            <div className="space-y-12 pt-4">
              {/* Bag Section */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DEDCD5] pb-4 dark:border-white/10">
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
                      Preview Bag
                    </p>
                    <h2 className="mt-1 font-serif text-[1.9rem] font-normal text-zinc-950 dark:text-white">
                      Your bag ({cartCount})
                    </h2>
                  </div>
                  {cartLines.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirmClearBag) {
                          clearCart();
                          setConfirmClearBag(false);
                        } else {
                          setConfirmClearBag(true);
                        }
                      }}
                      className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 underline decoration-[#DEDCD5] underline-offset-4 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400"
                    >
                      {confirmClearBag ? "Confirm clear" : "Clear bag"}
                    </button>
                  ) : null}
                </div>

                {cartLines.length === 0 ? (
                  <div className="flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
                    <p className="font-sans text-[13.5px] text-zinc-500 dark:text-neutral-400">
                      Your preview bag is empty. Add pieces from the store to review sizes and totals.
                    </p>
                    <Link
                      href="/shop/"
                      className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg !bg-black px-5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                    >
                      Browse Store
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-8 pt-2 md:grid-cols-[minmax(0,1fr)_300px]">
                    <div className="divide-y divide-[#DEDCD5] dark:divide-white/10">
                      {cartLines.map((line) => (
                        <div key={`${line.product.id}-${line.size}`} className="flex gap-4 py-5">
                          <Link
                            href={`/product/${line.product.id}/`}
                            className="relative h-24 w-20 shrink-0 overflow-hidden bg-zinc-100 dark:bg-zinc-900"
                          >
                            <Image
                              src={line.product.image}
                              alt={line.product.imageAlt}
                              fill
                              sizes="80px"
                              className="object-cover object-top"
                            />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${line.product.id}/`}
                                  className="block truncate font-sans text-[13.5px] font-semibold text-zinc-950 hover:underline dark:text-white"
                                >
                                  {line.product.name}
                                </Link>
                                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 dark:text-neutral-500">
                                  Size {line.size}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(line.product.id, line.size)}
                                className="cursor-pointer font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-400 hover:text-red-600 dark:text-neutral-500 dark:hover:text-red-400"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="inline-flex items-center border-b border-[#DEDCD5] pb-0.5 dark:border-white/20">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  onClick={() => changeQuantity(line.product.id, line.size, -1)}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center text-zinc-600 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                                >
                                  <StoreIcon name="minus" size={12} />
                                </button>
                                <span className="min-w-7 text-center font-mono text-[11.5px] font-semibold tabular-nums text-zinc-950 dark:text-white">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  onClick={() => changeQuantity(line.product.id, line.size, 1)}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center text-zinc-600 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                                >
                                  <StoreIcon name="plus" size={12} />
                                </button>
                              </div>
                              <p className="font-mono text-[12px] font-semibold tabular-nums text-zinc-950 dark:text-white">
                                {formatCurrencyPrice((line.product.price ?? 0) * line.quantity, currency)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="h-fit border-t border-[#DEDCD5] pt-5 dark:border-white/10 md:border-l md:border-t-0 md:pl-8 md:pt-5">
                      <p className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                        {deliveryRemainingBDT === 0
                          ? "Free delivery threshold reached."
                          : `${formatCurrencyPrice(deliveryRemainingBDT, currency)} from free delivery.`}
                      </p>
                      <div className="mt-2 h-[2px] w-full bg-[#DEDCD5] dark:bg-white/15">
                        <div
                          className="h-full bg-[#027559] transition-[width] duration-300 dark:bg-[#03bf93]"
                          style={{ width: `${deliveryProgressPct}%` }}
                        />
                      </div>
                      <div className="mt-6 flex items-baseline justify-between border-t border-[#DEDCD5] pt-4 dark:border-white/10">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-neutral-400">
                          Subtotal
                        </span>
                        <span className="font-serif text-[1.9rem] leading-none tabular-nums text-zinc-950 dark:text-white">
                          {formatCurrencyPrice(bagSubtotalBDT, currency)}
                        </span>
                      </div>
                      <p className="mt-4 font-sans text-[11.5px] leading-relaxed text-zinc-500 dark:text-neutral-400">
                        Checkout isn&apos;t live yet in this preview.
                      </p>
                    </div>
                  </div>
                )}
              </section>

              {/* Watchlist Grid */}
              <section>
                <div className="flex items-baseline justify-between gap-3 border-b border-[#DEDCD5] pb-4 dark:border-white/10">
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
                      Launchpad
                    </p>
                    <h2 className="mt-1 font-serif text-[1.9rem] font-normal text-zinc-950 dark:text-white">
                      Watchlist ({watchedStyles.length})
                    </h2>
                  </div>
                  <Link
                    href="/drops/calendar/"
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 underline decoration-[#DEDCD5] underline-offset-4 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                  >
                    Calendar →
                  </Link>
                </div>

                {watchedStyles.length === 0 ? (
                  <p className="py-6 font-sans text-[13.5px] text-zinc-500 dark:text-neutral-400">
                    No styles tracked yet. Bookmark upcoming drops from{" "}
                    <Link href="/drops/latest/" className="text-zinc-950 underline underline-offset-4 dark:text-white">
                      Launchpad
                    </Link>
                    .
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                    {watchedStyles.map((style) => (
                      <div key={style.id} className="group flex flex-col">
                        <Link
                          href={`/drops/styles/${style.id}/`}
                          className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900"
                        >
                          <Image
                            src={style.backdrop}
                            alt={style.backdropAlt}
                            fill
                            sizes="(max-width: 640px) 50vw, 300px"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </Link>
                        <div className="mt-2.5 flex items-baseline justify-between gap-2">
                          <Link
                            href={`/drops/styles/${style.id}/`}
                            className="truncate font-serif text-[1.15rem] text-zinc-950 hover:underline dark:text-white"
                          >
                            {style.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeWatchlistId(style.id)}
                            className="shrink-0 cursor-pointer font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-400 hover:text-red-600 dark:text-neutral-500 dark:hover:text-red-400"
                          >
                            Remove
                          </button>
                        </div>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-400 dark:text-neutral-500">
                          {style.code} · {style.releaseWindow}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Orders Honest Line */}
              <section className="flex flex-col justify-between gap-4 border-t border-[#DEDCD5] pt-6 dark:border-white/10 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-zinc-400 dark:text-neutral-500">
                    Orders
                  </p>
                  <p className="mt-1 font-sans text-[13.5px] text-zinc-600 dark:text-neutral-300">
                    No orders yet — checkout isn&apos;t live in this preview.
                  </p>
                </div>
                <Link
                  href="/track-order/"
                  className="w-fit font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-950 underline decoration-[#DEDCD5] underline-offset-4 hover:decoration-[#027559] dark:text-white dark:decoration-white/25 dark:hover:decoration-[#03bf93]"
                >
                  Track order preview →
                </Link>
              </section>
            </div>
          ) : null}

          {/* 5. SETTINGS — Minimal Hairline Rows */}
          {activeTab === "settings" ? (
            <div className="mx-auto max-w-xl divide-y divide-[#DEDCD5] border-y border-[#DEDCD5] dark:divide-white/10 dark:border-white/10">
              <div className="flex items-center justify-between gap-4 py-6">
                <div>
                  <p className="font-serif text-[1.3rem] text-zinc-950 dark:text-white">Appearance</p>
                  <p className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                    Storefront light or dark ground.
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  {(["light", "dark"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => applyTheme(mode)}
                      className={`relative cursor-pointer pb-1 font-mono text-[10.5px] uppercase tracking-[0.2em] ${
                        theme === mode
                          ? "font-semibold text-zinc-950 dark:text-white"
                          : "text-zinc-400 hover:text-zinc-950 dark:text-neutral-500 dark:hover:text-white"
                      }`}
                    >
                      {mode}
                      {theme === mode ? (
                        <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#027559] dark:bg-[#03bf93]" />
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-6">
                <div>
                  <p className="font-serif text-[1.3rem] text-zinc-950 dark:text-white">Currency</p>
                  <p className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                    Display prices in Taka or USD.
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  {(
                    [
                      { id: "BDT", label: "BDT ৳" },
                      { id: "USD", label: "USD $" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrency(item.id)}
                      className={`relative cursor-pointer pb-1 font-mono text-[10.5px] uppercase tracking-[0.2em] ${
                        currency === item.id
                          ? "font-semibold text-zinc-950 dark:text-white"
                          : "text-zinc-400 hover:text-zinc-950 dark:text-neutral-500 dark:hover:text-white"
                      }`}
                    >
                      {item.label}
                      {currency === item.id ? (
                        <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#027559] dark:bg-[#03bf93]" />
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-6">
                <div>
                  <p className="font-serif text-[1.3rem] text-zinc-950 dark:text-white">Account</p>
                  <p className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                    {isLoggedIn ? "Signed in locally (preview)." : "Browsing as guest."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLoggedIn(false)}
                  className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-950 underline underline-offset-4 dark:text-white"
                >
                  Sign out
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-6">
                <div>
                  <p className="font-serif text-[1.3rem] text-zinc-950 dark:text-white">
                    Reset identity
                  </p>
                  <p className="font-sans text-[12px] text-zinc-500 dark:text-neutral-400">
                    Clears name, handle, bio, city, and size.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmResetProfile) {
                        writeProfileSnapshot(DEFAULT_PROFILE);
                        setConfirmResetProfile(false);
                      } else {
                        setConfirmResetProfile(true);
                      }
                    }}
                    className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-red-600 underline underline-offset-4 dark:text-red-400"
                  >
                    {confirmResetProfile ? "Confirm" : "Reset"}
                  </button>
                  {confirmResetProfile ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetProfile(false)}
                      className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-2xl border border-[#DEDCD5] bg-white p-6 shadow-2xl dark:border-white/12 dark:bg-[#141414] sm:rounded-3xl sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#DEDCD5] pb-4 dark:border-white/10">
              <h2 className="font-serif text-[1.75rem] font-normal text-zinc-950 dark:text-white">
                Edit profile.
              </h2>
              <button
                type="button"
                aria-label="Close edit profile"
                onClick={() => setEditOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <StoreIcon name="close" size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-4 pb-1">
                <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DEDCD5] !bg-black font-serif text-[1.3rem] italic !text-white dark:border-white/15 dark:!bg-[#0e0e0e]">
                  {draftAvatarUrl ? (
                    <Image
                      src={draftAvatarUrl}
                      alt="Profile photo preview"
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    initials || "C"
                  )}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="cursor-pointer rounded-lg border border-[#DEDCD5] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:border-zinc-950 dark:border-white/15 dark:text-white dark:hover:border-[#03bf93]"
                  >
                    {draftAvatarUrl ? "Change photo" : "Upload photo"}
                  </button>
                  {draftAvatarUrl ? (
                    <button
                      type="button"
                      onClick={() => setDraftAvatarUrl("")}
                      className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
              <div>
                <label htmlFor="ig-name" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                  Name
                </label>
                <input
                  id="ig-name"
                  type="text"
                  maxLength={48}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your display name"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3.5 font-sans text-[14px] text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                />
              </div>
              <div>
                <label htmlFor="ig-handle" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                  Handle
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-[13px] text-zinc-400">
                    @
                  </span>
                  <input
                    id="ig-handle"
                    type="text"
                    maxLength={21}
                    value={draftHandle}
                    onChange={(e) => {
                      setDraftHandle(e.target.value);
                      if (profileError) setProfileError(null);
                    }}
                    placeholder="your_handle"
                    className="h-11 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-8 pr-3.5 font-mono text-[13px] text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="ig-bio" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                    Bio
                  </label>
                  <span className="font-mono text-[9.5px] text-zinc-400">{draftBio.length}/140</span>
                </div>
                <textarea
                  id="ig-bio"
                  rows={2}
                  maxLength={140}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  placeholder="Write a short bio…"
                  className="mt-1.5 w-full resize-none rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3.5 py-2.5 font-sans text-[13.5px] text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ig-city" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                    City
                  </label>
                  <input
                    id="ig-city"
                    type="text"
                    maxLength={48}
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                    placeholder="Dhaka"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3.5 font-sans text-[14px] text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                  />
                </div>
                <div>
                  <label htmlFor="ig-size" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-neutral-400">
                    Size
                  </label>
                  <select
                    id="ig-size"
                    value={draftSize}
                    onChange={(e) => setDraftSize(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3 font-mono text-[12px] text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                  >
                    {SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {profileError ? (
              <p role="alert" className="mt-4 font-sans text-[12px] text-red-600 dark:text-red-400">
                {profileError}
              </p>
            ) : null}

            <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-400 dark:text-neutral-500">
              Stored locally in this browser only
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="h-11 flex-1 cursor-pointer rounded-xl border border-[#DEDCD5] font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-700 hover:bg-zinc-50 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-11 flex-1 cursor-pointer rounded-xl !bg-black font-sans text-[12px] font-bold uppercase tracking-[0.14em] !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* New Street Note Composer Modal */}
      {composerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new post"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setComposerOpen(false);
          }}
        >
          <form
            onSubmit={handlePublishNote}
            className="w-full max-w-md rounded-2xl border border-[#DEDCD5] bg-white p-6 shadow-2xl dark:border-white/12 dark:bg-[#141414] sm:rounded-3xl sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-[#DEDCD5] pb-4 dark:border-white/10">
              <h2 className="font-serif text-[1.75rem] font-normal text-zinc-950 dark:text-white">
                New Street note.
              </h2>
              <button
                type="button"
                aria-label="Close composer"
                onClick={() => setComposerOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <StoreIcon name="close" size={16} />
              </button>
            </div>
            <p className="mt-3 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
              Posts locally to your profile grid and the{" "}
              <Link href="/streets/" className="underline underline-offset-4">
                Streets feed
              </Link>{" "}
              in this browser.
            </p>
            <textarea
              rows={4}
              maxLength={500}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Drop a fit note, styling thought, or Dhaka sighting…"
              className="mt-4 w-full resize-none rounded-xl border border-[#DEDCD5] bg-zinc-50/70 p-3.5 font-sans text-[14px] leading-relaxed text-zinc-950 outline-none focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="font-mono text-[10px] text-zinc-400">{noteText.length}/500</span>
              <button
                type="submit"
                disabled={!noteText.trim()}
                className="h-10 cursor-pointer rounded-xl !bg-black px-6 font-sans text-[11.5px] font-bold uppercase tracking-[0.14em] !text-white transition-colors hover:!bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
              >
                Post
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Feed Post / Reel Detail Modal */}
      {activeModalFeedItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Post details"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedFeedItem(null);
          }}
        >
          <div className="relative grid w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white shadow-2xl dark:border-white/12 dark:bg-[#141414] sm:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <button
              type="button"
              aria-label="Close post details"
              onClick={() => setSelectedFeedItem(null)}
              className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm hover:bg-black"
            >
              <StoreIcon name="close" size={14} />
            </button>

            <div className="relative flex aspect-square items-center justify-center bg-zinc-950 p-6 text-white">
              {activeModalFeedItem.kind === "local" ? (
                <p className="font-serif text-[1.7rem] leading-snug text-white">
                  {activeModalFeedItem.post.text}
                </p>
              ) : activeModalFeedItem.kind === "reel" ? (
                activeModalFeedItem.reel.thumbnailUrl ? (
                  <Image
                    src={activeModalFeedItem.reel.thumbnailUrl}
                    alt={activeModalFeedItem.reel.caption ?? "Street reel"}
                    fill
                    sizes="(max-width: 640px) 100vw, 380px"
                    className="object-cover"
                  />
                ) : (
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
                    Street Reel
                  </span>
                )
              ) : (
                <Image
                  src={activeModalFeedItem.style.poster}
                  alt={activeModalFeedItem.style.posterAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, 380px"
                  className="object-cover"
                />
              )}
            </div>

            <div className="flex flex-col p-5 sm:p-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                {activeModalFeedItem.kind === "local"
                  ? `@${displayHandle} · Local Note`
                  : activeModalFeedItem.kind === "reel"
                    ? "Classified. Streets Reel"
                    : `${activeModalFeedItem.style.code} · Style Drop`}
              </p>

              <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-zinc-700 dark:text-neutral-300">
                {activeModalFeedItem.kind === "local"
                  ? activeModalFeedItem.post.text
                  : activeModalFeedItem.kind === "reel"
                    ? activeModalFeedItem.reel.caption || "Classified. street motion clip."
                    : activeModalFeedItem.style.tagline}
              </p>

              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 dark:text-neutral-500">
                {activeModalFeedItem.kind === "local"
                  ? formatUtcDate(activeModalFeedItem.post.createdAt)
                  : activeModalFeedItem.kind === "reel"
                    ? `${formatCompactCount(activeModalFeedItem.reel.views)} views · ${formatUtcDate(activeModalFeedItem.reel.timestamp)}`
                    : activeModalFeedItem.style.releaseWindow}
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#DEDCD5] pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => toggleFeedLike(activeModalFeedItem.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    feedStore.likedIds.includes(activeModalFeedItem.id)
                      ? "border-red-500/40 bg-red-500/[0.07] text-red-600 dark:border-red-400/40 dark:text-red-400"
                      : "border-[#DEDCD5] text-zinc-700 dark:border-white/15 dark:text-neutral-300"
                  }`}
                >
                  {feedStore.likedIds.includes(activeModalFeedItem.id) ? "Liked" : "Like"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFeedSave(activeModalFeedItem.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    feedStore.savedIds.includes(activeModalFeedItem.id)
                      ? "border-[#027559]/40 bg-[#027559]/[0.07] text-[#027559] dark:border-[#03bf93]/40 dark:text-[#03bf93]"
                      : "border-[#DEDCD5] text-zinc-700 dark:border-white/15 dark:text-neutral-300"
                  }`}
                >
                  {feedStore.savedIds.includes(activeModalFeedItem.id) ? "Saved" : "Save"}
                </button>
                {activeModalFeedItem.kind === "local" ? (
                  <button
                    type="button"
                    onClick={() => {
                      deleteLocalStreetPost(activeModalFeedItem.id);
                      setSelectedFeedItem(null);
                    }}
                    className="ml-auto cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red-600 hover:underline dark:text-red-400"
                  >
                    Delete
                  </button>
                ) : activeModalFeedItem.kind === "style" ? (
                  <Link
                    href={`/drops/styles/${activeModalFeedItem.style.id}/`}
                    className="ml-auto font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-950 underline underline-offset-4 dark:text-white"
                  >
                    Open →
                  </Link>
                ) : (
                  <Link
                    href="/streets/"
                    className="ml-auto font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-950 underline underline-offset-4 dark:text-white"
                  >
                    Streets →
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FeedGridTile({
  item,
  badge,
  onOpen,
}: {
  item: FeedPreviewItem;
  badge: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-zinc-950 text-left dark:bg-[#141414]"
    >
      {item.kind === "local" ? (
        <div className="flex h-full w-full flex-col justify-between p-3 text-white sm:p-4">
          <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#03bf93]">
            {badge}
          </span>
          <p className="line-clamp-4 font-serif text-[0.95rem] leading-snug sm:text-[1.2rem]">
            {item.post.text}
          </p>
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/50">
            {formatUtcDate(item.post.createdAt)}
          </span>
        </div>
      ) : item.kind === "reel" ? (
        <>
          {item.reel.thumbnailUrl ? (
            <Image
              src={item.reel.thumbnailUrl}
              alt={item.reel.caption ?? "Street reel"}
              fill
              sizes="(max-width: 640px) 33vw, 315px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : null}
          <span className="pointer-events-none absolute left-2 top-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            {badge}
          </span>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pb-2 pt-6 font-mono text-[9.5px] text-white/90">
            {formatCompactCount(item.reel.views)} views
          </span>
        </>
      ) : (
        <>
          <Image
            src={item.style.poster}
            alt={item.style.posterAlt}
            fill
            sizes="(max-width: 640px) 33vw, 315px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="pointer-events-none absolute left-2 top-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            {item.style.code}
          </span>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pb-2 pt-6 font-serif text-[0.95rem] text-white">
            {item.style.title}
          </span>
        </>
      )}
    </button>
  );
}

function ProfileEmptyState({
  icon,
  title,
  body,
  ctaLabel,
  onClick,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  ctaLabel: string;
  onClick?: () => void;
  href?: string;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center sm:py-24">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-950/20 text-zinc-950 dark:border-white/25 dark:text-white">
        {icon}
      </div>
      <h2 className="mt-5 font-serif text-[1.95rem] font-normal leading-tight text-zinc-950 dark:text-white sm:text-[2.25rem]">
        {title}
      </h2>
      <p className="mt-2 max-w-sm font-sans text-[13px] leading-relaxed text-zinc-500 dark:text-neutral-400">
        {body}
      </p>
      {href ? (
        <Link
          href={href}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg !bg-black px-6 font-sans text-[12px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
        >
          {ctaLabel}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg !bg-black px-6 font-sans text-[12px] font-semibold !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
