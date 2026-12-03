export function authHeader() {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
}

export async function send(url, options) {
  try {
    return await fetch(url, options);
  } catch {
    throw new Error("Can't reach the server. Please try again.");
  }
}

export async function readAnswer(res) {
  if (res.status === 204) return null;
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
