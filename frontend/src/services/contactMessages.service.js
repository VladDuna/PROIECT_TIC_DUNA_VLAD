import { apiFetch } from "./api";

export function createContactMessage(payload) {
  return apiFetch("/api/contact-messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listAdminContactMessages() {
  return apiFetch("/api/contact-messages/admin/all");
}

export function updateContactMessageStatus(messageId, status, adminNote = "") {
  return apiFetch(`/api/contact-messages/admin/${messageId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, adminNote }),
  });
}
