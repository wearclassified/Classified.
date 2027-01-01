import { PROFILE_CHANGE_EVENT, PROFILE_STORAGE_KEY } from "./demo-accounts";

export type ProfileAvatarSnapshot = {
  avatarUrl: string;
  initials: string;
  displayName: string;
  handle: string;
};

export const EMPTY_PROFILE_AVATAR: ProfileAvatarSnapshot = {
  avatarUrl: "",
  initials: "C",
  displayName: "Classified Member",
  handle: "",
};

let cachedRaw: string | null = null;
let cachedSnapshot: ProfileAvatarSnapshot = EMPTY_PROFILE_AVATAR;

function computeInitials(displayName: string, handle: string): string {
  const source = displayName.trim() || handle.trim() || "C";
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);
  const chars = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return chars || "C";
}

export function readProfileAvatarSnapshot(): ProfileAvatarSnapshot {
  if (typeof window === "undefined") return EMPTY_PROFILE_AVATAR;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_PROFILE_AVATAR;
      return EMPTY_PROFILE_AVATAR;
    }
    const parsed = JSON.parse(raw) as {
      displayName?: unknown;
      handle?: unknown;
      avatarUrl?: unknown;
    };
    const displayName =
      typeof parsed.displayName === "string" && parsed.displayName.trim()
        ? parsed.displayName.trim()
        : "Classified Member";
    const handle = typeof parsed.handle === "string" ? parsed.handle.trim() : "";
    const avatarUrl =
      typeof parsed.avatarUrl === "string" &&
      (parsed.avatarUrl.startsWith("data:image/") || parsed.avatarUrl.startsWith("/"))
        ? parsed.avatarUrl
        : "";
    cachedSnapshot = {
      avatarUrl,
      initials: computeInitials(typeof parsed.displayName === "string" ? parsed.displayName : "", handle),
      displayName,
      handle: handle.replace(/^@+/, ""),
    };
    return cachedSnapshot;
  } catch {
    return EMPTY_PROFILE_AVATAR;
  }
}

export function subscribeProfileAvatar(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PROFILE_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PROFILE_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file (JPG, PNG, or WebP)."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image must be 8 MB or smaller."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) {
        reject(new Error("Could not read the selected image."));
        return;
      }
      const img = new window.Image();
      img.onerror = () => reject(new Error("Unsupported or corrupted image file."));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser could not process the image."));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch {
          reject(new Error("Could not encode the image."));
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
