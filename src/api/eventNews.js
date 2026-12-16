/**
 * Lists all event news items.
 * Resolves to { ok: true, data } with an array of news items, or { ok: false, status, data }.
 */
export async function getEventNews() {
  const response = await fetch("/api/event-news", {
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}
