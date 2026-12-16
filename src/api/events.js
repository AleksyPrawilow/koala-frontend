/**
 * Lists all published events ordered by start date ascending.
 * Resolves to { ok: true, data } with an array of events, or { ok: false, status, data }.
 */
export async function getEvents() {
  const response = await fetch("/api/events", {
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}

/**
 * Fetches one event by id.
 * Resolves to { ok: true, data } with the event, or { ok: false, status, data }.
 */
export async function getEvent(eventId) {
  const response = await fetch(`/api/events/${encodeURIComponent(eventId)}`, {
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}

/**
 * Fetches the ordered participant task list for an event. The server enforces that the
 * authenticated USER is the captain of an approved team in this event.
 */
export async function getEventTasks(eventId) {
  const response = await fetch(`/api/events/${encodeURIComponent(eventId)}/tasks`, {
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}

/**
 * Creates a new event (contest edition). Only organisers and administrators may do this.
 * Resolves to { ok: true, data } with the created event, or { ok: false, status, data } with the
 * parsed error body. Throws only when the server cannot be reached.
 */
export async function createEvent(requestBody, csrfToken) {
  const response = await fetch("/api/events", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}
