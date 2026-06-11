import { defineStore } from "pinia";
import { listRecipes } from "../services/recipes.service";

export const useRecipesStore = defineStore("recipes", {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    loaded: false,
  }),

  getters: {
    byId: (state) => (id) => state.items.find((r) => r.id === id) || null,
  },

  actions: {
    async load(force = false) {
      if (this.loaded && !force) return;

      this.loading = true;
      this.error = null;

      try {
        this.items = await listRecipes("createdAt", "desc");
        this.loaded = true;
      } catch (e) {
        this.error = e?.message || "Eroare la încărcarea meselor.";
      } finally {
        this.loading = false;
      }
    },
  },
});
