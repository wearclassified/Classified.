export const PROFILE_STORAGE_KEY = "classified.profile.v1";
export const PROFILE_CHANGE_EVENT = "classified-profile-change";

export type DemoProfileSeed = {
  displayName: string;
  handle: string;
  bio: string;
  city: string;
  preferredSize: "M" | "L" | "XL" | "2XL" | "3XL" | "4XL";
};

export type DemoAccount = {
  id: string;
  label: string;
  email: string;
  previewPasscode: string;
  profile: DemoProfileSeed;
};

/**
 * Client-side preview demo accounts (no real auth backend connected).
 */
export const NEW_MEMBER_DEMO_ACCOUNT: DemoAccount = {
  id: "new-member",
  label: "New Member",
  email: "new.member@wearclassified.com",
  previewPasscode: "member123",
  profile: {
    displayName: "New Member",
    handle: "new.member",
    bio: "Just joined Classified. Exploring heavyweight drops and Dhaka street culture.",
    city: "Dhaka",
    preferredSize: "L",
  },
};

export function seedDemoProfileIfNeeded(account: DemoAccount): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const existing = JSON.parse(raw) as Partial<DemoProfileSeed>;
      if (existing.displayName?.trim() || existing.handle?.trim()) {
        return;
      }
    }
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(account.profile));
    window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}
