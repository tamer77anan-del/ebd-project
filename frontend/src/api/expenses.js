import { authHeader, readAnswer, send } from "./helpers.js";

const API = "http://localhost:3000/api/expenses";

export async function getChaletExpenses(chaletId) {
  const res = await send(`${API}/chalet/${chaletId}`, {
    headers: authHeader(),
  });
  return readAnswer(res);
}

export async function addExpense(expense) {
  const res = await send(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(expense),
  });
  return readAnswer(res);
}

export async function updateExpense(id, expense) {
  const res = await send(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(expense),
  });
  return readAnswer(res);
}

export async function removeExpense(id) {
  const res = await send(`${API}/${id}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  return readAnswer(res);
}

export async function getDashboard(chaletId) {
  const res = await send(`${API}/dashboard/${chaletId}`, {
    headers: authHeader(),
  });
  return readAnswer(res);
}
