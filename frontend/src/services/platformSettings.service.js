import { apiFetch } from "./api";

export function getBusinessSettings() {
  return apiFetch("/api/platform-settings/business");
}

export function updateBusinessSettings(payload) {
  return apiFetch("/api/platform-settings/business", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function resetBusinessSettings() {
  return apiFetch("/api/platform-settings/business/reset", {
    method: "POST",
    body: JSON.stringify({}),
  });
}
