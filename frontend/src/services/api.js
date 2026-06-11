import { auth, getIdTokenSafe } from "./firebase";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

export async function apiFetch(path, options = {}) {
  const token = await getIdTokenSafe();

  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // dacă backend-ul întoarce JSON de eroare, îl citim robust
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text };
  }

  if (!res.ok) {
    const msg =
      data?.error ||
      (Array.isArray(data?.errors) ? data.errors[0]?.msg : null) ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}
