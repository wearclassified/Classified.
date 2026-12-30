import { PROFILE_CHANGE_EVENT, PROFILE_STORAGE_KEY } from "@/features/auth/demo-accounts";
import { storeProducts } from "./data/catalog";
import { styleProfiles } from "./data/styles";

export type ThreadId = "studio" | "drops" | "shop" | "care";
export type InboxSection = "general" | "shop";

export type ReplyPreview = {
  id: string;
  senderLabel: string;
  text: string;
};

export type InboxMessage = {
  id: string;
  sender: "them" | "me";
  text: string;
  type?: "text" | "heart";
  createdAt?: string;
  replyTo?: ReplyPreview;
};

export type SharedStyleAttachment = {
  kind: "style";
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  href: string;
};

export type SharedLinksAttachment = {
  kind: "links";
  title: string;
  items: { label: string; meta: string; href: string }[];
};

export type InboxAttachment = SharedStyleAttachment | SharedLinksAttachment;

export type InboxThreadMeta = {
  id: ThreadId;
  section: InboxSection;
  name: string;
  handle: string;
  bio: string;
  avatarLabel: string;
  verified?: boolean;
  quickLinkLabel: string;
  quickLinkHref: string;
  seedMessages: InboxMessage[];
  attachment?: InboxAttachment;
  detailsLinks: { label: string; href: string }[];
};

export type InboxStore = {
  messagesByThread: Record<ThreadId, InboxMessage[]>;
  readThreads: ThreadId[];
  pinnedThreads: ThreadId[];
  mutedThreads: ThreadId[];
  reactionsById: Record<string, string>;
};

export const INBOX_STORAGE_KEY = "classified.inbox.v1";
export const INBOX_EVENT = "classified-inbox-change";

const featuredStyle = styleProfiles[0];
const featuredShopProduct = storeProducts.find(
  (product) => !product.comingSoon && typeof product.price === "number",
);

export const INBOX_THREADS: InboxThreadMeta[] = [
  {
    id: "studio",
    section: "general",
    name: "Classified. Studio",
    handle: "@wearclassified",
    bio: "Official studio thread · Local browser preview",
    avatarLabel: "C.",
    verified: true,
    quickLinkLabel: "Contact form",
    quickLinkHref: "/contact/",
    seedMessages: [
      {
        id: "seed-studio-1",
        sender: "them",
        text: "Welcome to Classified. Studio. Live DM delivery isn't connected yet in this preview — notes you write here stay saved locally in your browser.",
      },
      {
        id: "seed-studio-2",
        sender: "them",
        text: "For real orders, sizing help, or studio inquiries, open our Contact page anytime.",
      },
    ],
    attachment: {
      kind: "links",
      title: "Studio Shortcuts",
      items: [
        { label: "Contact & Support", meta: "Direct inquiry form", href: "/contact/" },
        { label: "Our Story", meta: "Built in Dhaka", href: "/about/" },
      ],
    },
    detailsLinks: [
      { label: "Contact & Support", href: "/contact/" },
      { label: "Our Story", href: "/about/" },
      { label: "Track Your Order", href: "/track-order/" },
    ],
  },
  {
    id: "drops",
    section: "general",
    name: "Drop Concierge",
    handle: "@classified.drops",
    bio: "Active silhouettes & Launchpad release slate",
    avatarLabel: "D.",
    verified: true,
    quickLinkLabel: "Launchpad",
    quickLinkHref: "/drops/latest/",
    seedMessages: [
      {
        id: "seed-drops-1",
        sender: "them",
        text: "Track live and upcoming silhouettes inside Launchpad. Save any style to your Watchlist to keep it pinned on your profile.",
      },
    ],
    attachment: featuredStyle
      ? {
          kind: "style",
          eyebrow: `${featuredStyle.code} · ${featuredStyle.statusLabel}`,
          title: featuredStyle.title.replace(/\.$/, ""),
          subtitle: `${featuredStyle.fabricWeight} · ${featuredStyle.silhouette}`,
          image: featuredStyle.poster,
          imageAlt: featuredStyle.posterAlt,
          href: `/drops/styles/${featuredStyle.id}/`,
        }
      : undefined,
    detailsLinks: [
      { label: "Latest Drop", href: "/drops/latest/" },
      { label: "Upcoming Drops", href: "/drops/upcoming/" },
      { label: "Drop Calendar", href: "/drops/calendar/" },
      { label: "Shop All Pieces", href: "/shop/" },
    ],
  },
  {
    id: "shop",
    section: "shop",
    name: "Classified. Shop",
    handle: "@classified.shop",
    bio: "Store catalog, bag notes & order tracking shortcuts",
    avatarLabel: "S.",
    verified: true,
    quickLinkLabel: "Open Store",
    quickLinkHref: "/shop/",
    seedMessages: [
      {
        id: "seed-shop-1",
        sender: "them",
        text: "Welcome to Classified. Shop. Real-time order support isn't connected in this preview — notes you write here stay saved locally in your browser.",
      },
      {
        id: "seed-shop-2",
        sender: "them",
        text: "Jump directly to the Store, Track Order, or featured in-stock pieces below.",
      },
    ],
    attachment: featuredShopProduct
      ? {
          kind: "style",
          eyebrow: `${featuredShopProduct.categoryLabel ?? featuredShopProduct.category} · In Store`,
          title: featuredShopProduct.name,
          subtitle: featuredShopProduct.gsm
            ? `${featuredShopProduct.gsm} GSM · View in Store`
            : "Available in Store",
          image: featuredShopProduct.image,
          imageAlt: featuredShopProduct.imageAlt,
          href: `/product/${featuredShopProduct.id}/`,
        }
      : undefined,
    detailsLinks: [
      { label: "Shop All Pieces", href: "/shop/" },
      { label: "Track Your Order", href: "/track-order/" },
      { label: "Size Guide", href: "/size-guide/" },
      { label: "Shipping & Returns", href: "/shipping-returns/" },
      { label: "Contact & Support", href: "/contact/" },
    ],
  },
  {
    id: "care",
    section: "shop",
    name: "Client Care",
    handle: "@classified.care",
    bio: "Fit specifications, garment care & delivery info",
    avatarLabel: "CC",
    quickLinkLabel: "Size guide",
    quickLinkHref: "/size-guide/",
    seedMessages: [
      {
        id: "seed-care-1",
        sender: "them",
        text: "Need exact measurements, wash care, or shipping details? Everything is linked right below.",
      },
    ],
    attachment: {
      kind: "links",
      title: "Client Care Guides",
      items: [
        { label: "Size Guide", meta: "Boxy & oversized fit chart", href: "/size-guide/" },
        { label: "FAQ", meta: "Orders, payment & drops", href: "/faq/" },
        { label: "Shipping & Returns", meta: "Delivery & exchange policy", href: "/shipping-returns/" },
        { label: "Garment Care", meta: "280–480 GSM care notes", href: "/origin/garment-care/" },
      ],
    },
    detailsLinks: [
      { label: "Size Guide", href: "/size-guide/" },
      { label: "FAQ", href: "/faq/" },
      { label: "Shipping & Returns", href: "/shipping-returns/" },
      { label: "Garment Care", href: "/origin/garment-care/" },
      { label: "Track Your Order", href: "/track-order/" },
    ],
  },
];

export const EMPTY_INBOX_STORE: InboxStore = {
  messagesByThread: {
    studio: [],
    drops: [],
    shop: [],
    care: [],
  },
  readThreads: ["studio", "care"],
  pinnedThreads: ["studio"],
  mutedThreads: [],
  reactionsById: {},
};

let cachedRaw: string | null = null;
let cachedStore: InboxStore = EMPTY_INBOX_STORE;

function isThreadId(value: unknown): value is ThreadId {
  return value === "studio" || value === "drops" || value === "shop" || value === "care";
}

function sanitizeMessages(input: unknown): InboxMessage[] {
  if (!Array.isArray(input)) return [];
  return input.filter(
    (item): item is InboxMessage =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as InboxMessage).id === "string" &&
      ((item as InboxMessage).sender === "me" || (item as InboxMessage).sender === "them") &&
      typeof (item as InboxMessage).text === "string",
  );
}

export function readInboxSnapshot(): InboxStore {
  if (typeof window === "undefined") return EMPTY_INBOX_STORE;
  try {
    const raw = window.localStorage.getItem(INBOX_STORAGE_KEY);
    if (raw === cachedRaw) return cachedStore;
    cachedRaw = raw;
    if (!raw) {
      cachedStore = EMPTY_INBOX_STORE;
      return EMPTY_INBOX_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<InboxStore>;
    const src = parsed.messagesByThread;
    const reactionsRaw = parsed.reactionsById;
    const reactionsById: Record<string, string> = {};
    if (reactionsRaw && typeof reactionsRaw === "object") {
      for (const [k, v] of Object.entries(reactionsRaw)) {
        if (typeof v === "string" && v.trim()) {
          reactionsById[k] = v;
        }
      }
    }

    cachedStore = {
      messagesByThread: {
        studio: sanitizeMessages(src?.studio),
        drops: sanitizeMessages(src?.drops),
        shop: sanitizeMessages(src?.shop),
        care: sanitizeMessages(src?.care),
      },
      readThreads: Array.isArray(parsed.readThreads)
        ? parsed.readThreads.filter(isThreadId)
        : ["studio", "care"],
      pinnedThreads: Array.isArray(parsed.pinnedThreads)
        ? parsed.pinnedThreads.filter(isThreadId)
        : ["studio"],
      mutedThreads: Array.isArray(parsed.mutedThreads)
        ? parsed.mutedThreads.filter(isThreadId)
        : [],
      reactionsById,
    };
    return cachedStore;
  } catch {
    return EMPTY_INBOX_STORE;
  }
}

export function writeInboxSnapshot(next: InboxStore): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(INBOX_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedStore = next;
    window.dispatchEvent(new Event(INBOX_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function subscribeInbox(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(INBOX_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(INBOX_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

let cachedHandleRaw: string | null = null;
let cachedHandle = "wearclassified";

export function readMemberHandleSnapshot(): string {
  if (typeof window === "undefined") return "wearclassified";
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedHandleRaw) return cachedHandle;
    cachedHandleRaw = raw;
    if (!raw) {
      cachedHandle = "wearclassified";
      return cachedHandle;
    }
    const parsed = JSON.parse(raw) as { handle?: unknown; displayName?: unknown };
    const handle = typeof parsed.handle === "string" ? parsed.handle.trim().replace(/^@+/, "") : "";
    const displayName =
      typeof parsed.displayName === "string" ? parsed.displayName.trim() : "";
    cachedHandle = handle || displayName || "wearclassified";
    return cachedHandle;
  } catch {
    return "wearclassified";
  }
}

export function subscribeMemberHandle(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PROFILE_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PROFILE_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function appendInboxMessage(
  threadId: ThreadId,
  payload: { text: string; type?: "text" | "heart"; replyTo?: ReplyPreview },
): string {
  const trimmed = payload.text.trim();
  if (!trimmed && payload.type !== "heart") return "";
  const cur = readInboxSnapshot();
  const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: InboxMessage = {
    id,
    sender: "me",
    text: payload.type === "heart" ? "❤️" : trimmed,
    type: payload.type ?? "text",
    createdAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
  };
  writeInboxSnapshot({
    ...cur,
    messagesByThread: {
      ...cur.messagesByThread,
      [threadId]: [...(cur.messagesByThread[threadId] ?? []), entry],
    },
    readThreads: cur.readThreads.includes(threadId)
      ? cur.readThreads
      : [...cur.readThreads, threadId],
  });
  return id;
}

export function unsendInboxMessage(threadId: ThreadId, messageId: string): void {
  const cur = readInboxSnapshot();
  const nextReactions = { ...cur.reactionsById };
  delete nextReactions[messageId];
  writeInboxSnapshot({
    ...cur,
    messagesByThread: {
      ...cur.messagesByThread,
      [threadId]: (cur.messagesByThread[threadId] ?? []).filter((m) => m.id !== messageId),
    },
    reactionsById: nextReactions,
  });
}

export function toggleInboxReaction(messageId: string, emoji: string): void {
  const cur = readInboxSnapshot();
  const nextReactions = { ...cur.reactionsById };
  if (nextReactions[messageId] === emoji) {
    delete nextReactions[messageId];
  } else {
    nextReactions[messageId] = emoji;
  }
  writeInboxSnapshot({
    ...cur,
    reactionsById: nextReactions,
  });
}

export function markThreadRead(threadId: ThreadId): void {
  const cur = readInboxSnapshot();
  if (cur.readThreads.includes(threadId)) return;
  writeInboxSnapshot({
    ...cur,
    readThreads: [...cur.readThreads, threadId],
  });
}

export function toggleThreadUnread(threadId: ThreadId): void {
  const cur = readInboxSnapshot();
  const isRead = cur.readThreads.includes(threadId);
  writeInboxSnapshot({
    ...cur,
    readThreads: isRead
      ? cur.readThreads.filter((id) => id !== threadId)
      : [...cur.readThreads, threadId],
  });
}

export function toggleThreadPinned(threadId: ThreadId): void {
  const cur = readInboxSnapshot();
  const isPinned = cur.pinnedThreads.includes(threadId);
  writeInboxSnapshot({
    ...cur,
    pinnedThreads: isPinned
      ? cur.pinnedThreads.filter((id) => id !== threadId)
      : [...cur.pinnedThreads, threadId],
  });
}

export function toggleThreadMuted(threadId: ThreadId): void {
  const cur = readInboxSnapshot();
  const isMuted = cur.mutedThreads.includes(threadId);
  writeInboxSnapshot({
    ...cur,
    mutedThreads: isMuted
      ? cur.mutedThreads.filter((id) => id !== threadId)
      : [...cur.mutedThreads, threadId],
  });
}

export function clearInboxThread(threadId: ThreadId): void {
  const cur = readInboxSnapshot();
  const thread = INBOX_THREADS.find((t) => t.id === threadId);
  const removedIds = new Set([
    ...(cur.messagesByThread[threadId] ?? []).map((m) => m.id),
    ...(thread?.seedMessages.map((m) => m.id) ?? []),
  ]);
  const nextReactions: Record<string, string> = {};
  for (const [k, v] of Object.entries(cur.reactionsById)) {
    if (!removedIds.has(k)) {
      nextReactions[k] = v;
    }
  }
  writeInboxSnapshot({
    ...cur,
    messagesByThread: {
      ...cur.messagesByThread,
      [threadId]: [],
    },
    reactionsById: nextReactions,
  });
}
