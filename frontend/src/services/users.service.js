import { apiFetch } from "./api";

// --- Canonical (API) ---
export function getMe() {
  return apiFetch(`/api/users/me`);
}

export function updateMe(payload) {
  return apiFetch(`/api/users/me`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// Admin-only
export function listUsers() {
  return apiFetch(`/api/users`);
}

// --- Backwards-compat (UI existent) ---

// Profile.vue cere getUserDoc(uid). Backend-ul are /me, iar uid e redundant.
export async function getUserDoc(uid) {
  if (!uid) return null;
  return getMe();
}

// Profile.vue folosește upsertUserProfile(uid, profile)
export async function upsertUserProfile(uid, profile) {
  if (!uid) throw new Error("Lipsește uid pentru salvarea profilului.");
  return updateMe({ profile });
}
