import { apiFetch } from "./api";

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "ALL") {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function createOrder(payload) {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listMyOrders() {
  return apiFetch("/api/orders/my");
}

export function getMyOrder(orderId) {
  return apiFetch(`/api/orders/my/${orderId}`);
}

export function listAdminOrders(filters = {}) {
  return apiFetch(`/api/orders/admin/all${toQueryString(filters)}`);
}

export function updateOrderStatus(orderId, status) {
  return apiFetch(`/api/orders/admin/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function updateOrderAdminFields(orderId, payload) {
  return apiFetch(`/api/orders/admin/${orderId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
