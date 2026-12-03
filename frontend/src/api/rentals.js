import { authHeader, readAnswer, send } from "./helpers.js";

const API = "http://localhost:3000/api/rentals";

export async function getMyRequests() {
  const res = await send(`${API}/mine`, {
    headers: authHeader(),
  });
  return readAnswer(res);
}

export async function requestWeek(chaletId, week) {
  const res = await send(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ chalet: chaletId, week: week }),
  });
  return readAnswer(res);
}

export async function answerRequest(id, status) {
  const res = await send(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ status: status }),
  });
  return readAnswer(res);
}

export async function cancelRequest(id) {
  const res = await send(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  return readAnswer(res);
}
