export const AUTH_STORAGE_KEY = "classified_auth_logged_in";
export const AUTH_CHANGE_EVENT = "classified-auth-change";

export function getIsLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.localStorage.getItem(AUTH_STORAGE_KEY) === "true" ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
}

export function setLoggedIn(
  loggedIn: boolean,
  options?: { remember?: boolean },
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    if (loggedIn) {
      const store = options?.remember === false ? window.sessionStorage : window.localStorage;
      store.setItem(AUTH_STORAGE_KEY, "true");
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

export function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
