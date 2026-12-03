import { authHeader, readAnswer, send } from "./helpers.js";

const API = "http://localhost:3000/api/chalets";

export async function getChalets() {
  const res = await send(API);
  return readAnswer(res);
}

export async function getChalet(id) {
  const res = await send(`${API}/${id}`);
  return readAnswer(res);
}

export async function createChalet(chalet) {
  const res = await send(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(chalet),
  });
  return readAnswer(res);
}

export async function updateChalet(id, chalet) {
  const res = await send(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(chalet),
  });
  return readAnswer(res);
}

export async function removeChalet(id) {
  const res = await send(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  return readAnswer(res);
}

export async function addOwner(id, email, share) {
  const res = await send(`${API}/${id}/owners`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ email, share }),
  });
  return readAnswer(res);
}

export async function removeOwner(id, userId) {
  const res = await send(`${API}/${id}/owners/${userId}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  return readAnswer(res);
}
