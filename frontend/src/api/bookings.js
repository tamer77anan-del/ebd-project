import { authHeader, readAnswer, send } from "./helpers.js";

const API = "http://localhost:3000/api/bookings";

export async function getChaletBookings(chaletId) {
  const res = await send(`${API}/chalet/${chaletId}`, {
    headers: authHeader(),
  });
  return readAnswer(res);
}

export async function bookFamilyWeek(chaletId, week) {
  const res = await send(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ chalet: chaletId, week: week }),
  });
  return readAnswer(res);
}

export async function cancelFamilyWeek(id) {
  const res = await send(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  return readAnswer(res);
}
