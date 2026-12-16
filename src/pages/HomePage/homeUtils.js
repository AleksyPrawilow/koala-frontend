import { PARTICIPANT_CATEGORIES } from "../../constants/participantCategories";
import { ROLES } from "../../constants/roles";

const ROLE_BADGE_LABELS = {
  [ROLES.USER]: "Konto ucznia",
  [ROLES.GUARDIAN]: "Konto opiekuna",
  [ROLES.ORGANISER]: "Konto organizatora",
  [ROLES.ADMIN]: "Konto administratora",
};

/** Local calendar date in YYYY-MM-DD format. */
export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Splits published events into currently active and upcoming lists. */
export function classifyEvents(events, todayIso = getTodayIsoDate()) {
  if (!Array.isArray(events)) {
    return { active: [], upcoming: [] };
  }

  const active = [];
  const upcoming = [];

  for (const event of events) {
    if (!event?.startDate || !event?.endDate) continue;
    if (event.startDate <= todayIso && event.endDate >= todayIso) {
      active.push(event);
    } else if (event.startDate > todayIso) {
      upcoming.push(event);
    }
  }

  return { active, upcoming };
}

/** Formats YYYY-MM-DD or an ISO timestamp as DD.MM.YYYY. */
export function formatDate(isoString) {
  if (!isoString || typeof isoString !== "string") return "";

  const dateOnlyMatch = isoString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnlyMatch && isoString.length === 10) {
    return `${dateOnlyMatch[3]}.${dateOnlyMatch[2]}.${dateOnlyMatch[1]}`;
  }

  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return dateOnlyMatch ? `${dateOnlyMatch[3]}.${dateOnlyMatch[2]}.${dateOnlyMatch[1]}` : isoString;
  }

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}.${month}.${year}`;
}

export function getCategoryLabel(categoryValue) {
  const found = PARTICIPANT_CATEGORIES.find((item) => item.value === categoryValue);
  return found ? found.label : categoryValue;
}

export function getRoleAccountBadge(role) {
  return ROLE_BADGE_LABELS[role] ?? "Konto użytkownika";
}
