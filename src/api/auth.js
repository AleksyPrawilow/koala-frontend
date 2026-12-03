export async function getCsrfToken() {
  const response = await fetch("/api/auth/csrf", { credentials: "include" });

  if (!response.ok) {
    throw new Error("Could not get CSRF token");
  }

  const data = await response.json();
  return data.token;
}

/**
 * Registers a new user.
 * Resolves to { ok: true } on success, or { ok: false, status, data } with the
 * parsed error body. Throws only when the server cannot be reached.
 */
export async function registerUser(requestBody, csrfToken) {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(requestBody),
  });

  if (response.ok) {
    return { ok: true };
  }

  const data = await response.json().catch(() => ({}));
  return { ok: false, status: response.status, data };
}
