const STORAGE_KEY = "koala.currentUser";

export function saveSessionUser(user) {
  if (!user || typeof user !== "object") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
}

export function loadSessionUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSessionUser() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
}

export function getUserInitials(user) {
  const first = user?.firstName?.trim()?.[0] ?? "";
  const last = user?.lastName?.trim()?.[0] ?? "";
  return (first + last).toUpperCase() || "TY";
}
