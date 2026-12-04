import { getCsrfToken } from "./auth";

export async function createEvent(requestBody) {
    const csrfToken = await getCsrfToken();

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

    return {
        ok: response.ok,
        status: response.status,
        data,
    };
}