import { apiFetch } from "./api";

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export function listMealPlans(params = {}) {
  return apiFetch(`/api/meal-plans${toQueryString(params)}`);
}

export function getMealPlan(id) {
  return apiFetch(`/api/meal-plans/${encodeURIComponent(id)}`);
}

export function createMealPlan(payload) {
  return apiFetch("/api/meal-plans", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateMealPlan(id, payload) {
  return apiFetch(`/api/meal-plans/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deactivateMealPlan(id) {
  return apiFetch(`/api/meal-plans/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
