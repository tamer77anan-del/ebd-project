import { send } from "./helpers.js";

const API = "http://localhost:3000/api/auth";

async function post(path, body) {
  const res = await send(`${API}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export function register(name, email, password, role) {
  return post("register", { name, email, password, role });
}

export function login(email, password) {
  return post("login", { email, password });
}
