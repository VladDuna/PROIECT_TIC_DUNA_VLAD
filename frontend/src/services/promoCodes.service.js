import { apiFetch } from "./api";

export function listAdminPromoCodes() {
  return apiFetch("/api/promo-codes/admin/all");
}

export function createPromoCode(payload) {
  return apiFetch("/api/promo-codes/admin", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePromoCode(code, payload) {
  return apiFetch(`/api/promo-codes/admin/${encodeURIComponent(code)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function validatePromoCode(payload) {
  return apiFetch("/api/promo-codes/validate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
