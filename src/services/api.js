const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function api(path, options = {}) {
  const token = localStorage.getItem("zozis_token");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "İşlem tamamlanamadı.");
  return data;
}

export function saveSession({ token, user }) {
  localStorage.setItem("zozis_token", token);
  localStorage.setItem("zozis_user", JSON.stringify(user));
}
