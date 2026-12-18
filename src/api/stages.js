async function toResult(response) {
  const data = await response.json().catch(() => ({}));
  return response.ok ? { ok: true, data } : { ok: false, status: response.status, data };
}

const stagesUrl = (eventId) => `/api/events/${encodeURIComponent(eventId)}/stages`;

function sendJson(url, method, body, csrfToken) {
  return fetch(url, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": csrfToken,
    },
    body: JSON.stringify(body),
  }).then(toResult);
}

/*
 * Every function resolves to { ok: true, data } or { ok: false, status, data },
 * and throws only when the server cannot be reached.
 */

/** Lists the stages of an event in their order: [{ id, name, sortOrder }]. */
export async function getStages(eventId) {
  return toResult(await fetch(stagesUrl(eventId), { credentials: "include" }));
}

/** Adds a stage at the end of the event. Body: { name }. */
export function createStage(eventId, requestBody, csrfToken) {
  return sendJson(stagesUrl(eventId), "POST", requestBody, csrfToken);
}

/** Sets the order of stages. stageIds must contain every stage of the event exactly once. */
export function reorderStages(eventId, stageIds, csrfToken) {
  return sendJson(`${stagesUrl(eventId)}/order`, "PUT", { stageIds }, csrfToken);
}

/** Renames an existing stage. Body: { name }. */
export function updateStage(eventId, stageId, requestBody, csrfToken) {
  return sendJson(`${stagesUrl(eventId)}/${encodeURIComponent(stageId)}`, "PUT", requestBody, csrfToken);
}

/** Deletes a stage and its tasks when none of them has answers yet. */
export function deleteStage(eventId, stageId, csrfToken) {
  return fetch(`${stagesUrl(eventId)}/${encodeURIComponent(stageId)}`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "X-XSRF-TOKEN": csrfToken,
    },
  }).then(toResult);
}

/** Adds a task at the end of a stage. Body: { stageId, title, description, autoCheck, expectedAnswer }. */
export function createTask(eventId, requestBody, csrfToken) {
  return sendJson(`/api/events/${encodeURIComponent(eventId)}/tasks`, "POST", requestBody, csrfToken);
}

/** Updates an existing task. Body: { title, description, autoCheck, expectedAnswer }. */
export function updateTask(eventId, taskId, requestBody, csrfToken) {
  return sendJson(
    `/api/events/${encodeURIComponent(eventId)}/tasks/${encodeURIComponent(taskId)}`,
    "PUT",
    requestBody,
    csrfToken
  );
}

/** Sets the order of tasks in a stage. taskIds must contain every task of the stage exactly once. */
export function reorderTasks(eventId, stageId, taskIds, csrfToken) {
  const url = `${stagesUrl(eventId)}/${encodeURIComponent(stageId)}/tasks/order`;
  return sendJson(url, "PUT", { taskIds }, csrfToken);
}

/** Deletes a task that has no answers yet. */
export function deleteTask(eventId, taskId, csrfToken) {
  return fetch(
    `/api/events/${encodeURIComponent(eventId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        "X-XSRF-TOKEN": csrfToken,
      },
    }
  ).then(toResult);
}
