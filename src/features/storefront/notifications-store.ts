import { storeProducts } from "./data/catalog";
import { styleProfiles } from "./data/styles";

export const NOTIFICATIONS_STORAGE_KEY = "classified.notifications.v1";
export const NOTIFICATIONS_EVENT = "classified-notifications-change";

export type NotificationSection = "drops" | "shop";
export type NotificationGroup = "now_live" | "upcoming" | "shop";

export type NotificationState = {
  readIds: string[];
  dismissedIds: string[];
};

export type CatalogNotification = {
  id: string;
  section: NotificationSection;
  group: NotificationGroup;
  actor: string;
  avatarLabel: string;
  message: string;
  meta: string;
  href: string;
  image: string;
  imageAlt: string;
};

export const EMPTY_NOTIFICATIONS_STATE: NotificationState = {
  readIds: [],
  dismissedIds: [],
};

const DROP_NOTIFICATIONS: CatalogNotification[] = styleProfiles.map((style) => {
  const cleanTitle = style.title.replace(/\.$/, "");
  const isLive = style.status === "live";
  return {
    id: `style-${style.id}`,
    section: "drops",
    group: isLive ? "now_live" : "upcoming",
    actor: "wearclassified",
    avatarLabel: "C.",
    message: isLive
      ? `released ${cleanTitle} in Launchpad.`
      : `listed ${cleanTitle} as an upcoming drop.`,
    meta: `${style.code} · ${isLive ? style.statusLabel : style.releaseWindow}`,
    href: `/drops/styles/${style.id}/`,
    image: style.poster,
    imageAlt: style.posterAlt,
  };
});

const SHOP_NOTIFICATIONS: CatalogNotification[] = storeProducts
  .filter((product) => !product.comingSoon && typeof product.price === "number")
  .slice(0, 4)
  .map((product) => ({
    id: `shop-${product.id}`,
    section: "shop",
    group: "shop",
    actor: "classified.shop",
    avatarLabel: "S.",
    message: `stocked ${product.name} in the Store.`,
    meta: `${product.categoryLabel ?? product.category} · In Store`,
    href: `/product/${product.id}/`,
    image: product.image,
    imageAlt: product.imageAlt,
  }));

export const CATALOG_NOTIFICATIONS: CatalogNotification[] = [
  ...DROP_NOTIFICATIONS,
  ...SHOP_NOTIFICATIONS,
];

let cachedRaw: string | null = null;
let cachedState: NotificationState = EMPTY_NOTIFICATIONS_STATE;

export function readNotificationsSnapshot(): NotificationState {
  if (typeof window === "undefined") return EMPTY_NOTIFICATIONS_STATE;
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = EMPTY_NOTIFICATIONS_STATE;
      return EMPTY_NOTIFICATIONS_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<NotificationState>;
    cachedState = {
      readIds: Array.isArray(parsed.readIds)
        ? parsed.readIds.filter((item): item is string => typeof item === "string")
        : [],
      dismissedIds: Array.isArray(parsed.dismissedIds)
        ? parsed.dismissedIds.filter((item): item is string => typeof item === "string")
        : [],
    };
    return cachedState;
  } catch {
    return EMPTY_NOTIFICATIONS_STATE;
  }
}

export function writeNotificationsSnapshot(next: NotificationState): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedState = next;
    window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function subscribeNotifications(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(NOTIFICATIONS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(NOTIFICATIONS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function markNotificationRead(id: string): void {
  const cur = readNotificationsSnapshot();
  if (cur.readIds.includes(id)) return;
  writeNotificationsSnapshot({
    ...cur,
    readIds: [...cur.readIds, id],
  });
}

export function markAllNotificationsRead(ids: string[]): void {
  const cur = readNotificationsSnapshot();
  const merged = Array.from(new Set([...cur.readIds, ...ids]));
  writeNotificationsSnapshot({ ...cur, readIds: merged });
}

export function dismissNotification(id: string): void {
  const cur = readNotificationsSnapshot();
  writeNotificationsSnapshot({
    readIds: cur.readIds.includes(id) ? cur.readIds : [...cur.readIds, id],
    dismissedIds: cur.dismissedIds.includes(id)
      ? cur.dismissedIds
      : [...cur.dismissedIds, id],
  });
}

export function restoreNotifications(): void {
  writeNotificationsSnapshot({
    ...readNotificationsSnapshot(),
    dismissedIds: [],
  });
}
