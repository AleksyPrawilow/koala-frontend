/**
 * Creates a new team for a published competition event. Only authenticated students (USER role)
 * may do this. Resolves to { ok: true, data } on 201 Created, or { ok: false, status, data }
 * with the parsed error body. Throws only when the server cannot be reached.
 */
export async function createTeam(requestBody, csrfToken) {
  const response = await fetch("/api/teams", {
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

/**
 * Fetches teams where the authenticated student is the captain.
 */
export async function getMyTeams() {
  const response = await fetch("/api/teams/my", {
    credentials: "include",
  });

  const data = await response.json().catch(() => ([]));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}
