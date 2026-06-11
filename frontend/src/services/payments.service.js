import { apiFetch } from "./api";

export function getStripePaymentConfig() {
  return apiFetch("/api/payments/config");
}

export function createStripeCheckoutSession(orderId) {
  return apiFetch("/api/payments/create-checkout-session", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}

export function getStripeCheckoutSession(sessionId) {
  return apiFetch(`/api/payments/checkout-session/${encodeURIComponent(sessionId)}`);
}

export function markStripePaymentCancelled(orderId) {
  return apiFetch("/api/payments/mark-cancelled", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}
