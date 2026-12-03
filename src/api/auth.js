
export async function getCsrfToken() {
  const response = await fetch("/api/auth/csrf", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not get CSRF token");
  }

  const data = await response.json();
  return data.token;
}

/**
 * Rejestracja użytkownika.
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

/**
 * Logowanie użytkownika.
 */
export async function loginUser(requestBody, csrfToken) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json().catch(() => ({}));

  if (response.ok) {
    return { ok: true, data };
  }

  return { ok: false, status: response.status, data };
}
