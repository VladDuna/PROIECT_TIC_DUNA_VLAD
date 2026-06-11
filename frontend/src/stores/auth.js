import { defineStore } from "pinia";
import { auth } from "../services/firebase";
import { getMe, updateMe } from "../services/users.service";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null,        // { uid, email }
    role: null,        // "user" | "admin"
    favorites: [],     // array de recipeId
    loading: true,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    isAdmin: (state) => state.role === "admin",
  },

  actions: {
    async init() {
      onAuthStateChanged(auth, async (firebaseUser) => {
        this.loading = true;
        this.error = null;

        if (!firebaseUser) {
          this.user = null;
          this.role = null;
          this.favorites = [];
          this.loading = false;
          return;
        }

        this.user = { uid: firebaseUser.uid, email: firebaseUser.email };

        // Load role + favorites via API (/api/users/me)
        try {
          const me = await getMe();
          this.role = me?.role || "user";
          this.favorites = Array.isArray(me?.favorites) ? me.favorites : [];
        } catch (e) {
          // Fallback safe (nu blocăm UI complet dacă backend-ul e indisponibil temporar)
          this.role = "user";
          this.favorites = [];
          this.error = e?.message || "Nu s-a putut încărca profilul utilizatorului.";
        } finally {
          this.loading = false;
        }
      });
    },

    async refreshMe() {
      if (!this.user?.uid) return null;
      const me = await getMe();
      this.role = me?.role || "user";
      this.favorites = Array.isArray(me?.favorites) ? me.favorites : [];
      return me;
    },

    async register(email, password) {
      this.error = null;
      await createUserWithEmailAndPassword(auth, email, password);

      // Forțează inițializarea doc-ului user pe backend (GET /me creează dacă lipsește)
      try {
        await this.refreshMe();
      } catch {
        // nu blocăm register dacă backend-ul nu răspunde în momentul ăsta
      }
    },

    async login(email, password) {
      this.error = null;
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged va încărca automat /me
    },

    async logout() {
      await signOut(auth);
      // onAuthStateChanged va reseta automat state-ul
    },

    async addFavorite(recipeId) {
      if (!this.user) return;

      const current = Array.isArray(this.favorites) ? this.favorites : [];
      if (current.includes(recipeId)) return;

      const next = [...current, recipeId];

      // Persistăm prin API
      await updateMe({ favorites: next });

      // Actualizăm local după succes
      this.favorites = next;
    },

    async removeFavorite(recipeId) {
      if (!this.user) return;

      const current = Array.isArray(this.favorites) ? this.favorites : [];
      if (!current.includes(recipeId)) return;

      const next = current.filter((x) => x !== recipeId);

      await updateMe({ favorites: next });
      this.favorites = next;
    },

    async toggleFavorite(recipeId) {
      const isFav = Array.isArray(this.favorites) && this.favorites.includes(recipeId);
      if (isFav) return this.removeFavorite(recipeId);
      return this.addFavorite(recipeId);
    },
  },
});
