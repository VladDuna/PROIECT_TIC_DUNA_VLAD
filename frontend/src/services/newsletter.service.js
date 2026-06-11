import { apiFetch } from "./api";

export function subscribeNewsletter(payload) {
  return apiFetch("/api/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listNewsletterSubscribers() {
  return apiFetch("/api/newsletter/admin/all");
}

export function updateNewsletterSubscriber(id, payload) {
  return apiFetch(`/api/newsletter/admin/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
