import { apiFetch } from "./api";

export function listRecipes(sortField = "createdAt", sortDir = "desc") {
  return apiFetch(`/api/recipes?sortField=${encodeURIComponent(sortField)}&sortDir=${encodeURIComponent(sortDir)}`);
}

export function getRecipe(id) {
  return apiFetch(`/api/recipes/${id}`);
}

export function createRecipe(data) {
  return apiFetch(`/api/recipes`, { method: "POST", body: JSON.stringify(data) });
}

export function updateRecipe(id, data) {
  return apiFetch(`/api/recipes/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function removeRecipe(id) {
  return apiFetch(`/api/recipes/${id}`, { method: "DELETE" });
}
