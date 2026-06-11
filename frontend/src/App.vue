<template>
  <v-app :class="['app-shell', routeThemeClass, { 'app-shell--document': hideShell }]">
    <v-app-bar v-if="!hideShell" elevation="0" class="app-bar" border height="82">
      <v-container fluid class="px-4 px-md-6 d-flex align-center">
        <RouterLink :to="{ name: 'home' }" class="brand-link" aria-label="CalenDiet - pagina principală">
          <img :src="calendietLogo" class="brand-logo-image" alt="CalenDiet" />
        </RouterLink>

        <v-spacer />

        <template v-if="!auth.isAuthenticated">
          <v-btn variant="text" :to="{ name: 'login' }">Login</v-btn>
          <v-btn color="primary" variant="flat" :to="{ name: 'register' }">Înregistrare</v-btn>
        </template>

        <template v-else>
          <div class="nav-actions d-none d-md-flex align-center ga-1">
            <v-btn class="nav-primary" variant="flat" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">
              Meniu
            </v-btn>

            <v-menu>
              <template #activator="{ props }">
                <v-btn variant="text" v-bind="props" append-icon="mdi-chevron-down" prepend-icon="mdi-calendar-heart">
                  Planuri
                </v-btn>
              </template>

              <v-list density="compact" nav min-width="290" class="nav-menu-card">
                <v-list-subheader>Planuri prestabilite</v-list-subheader>
                <v-list-item
                  :to="{ name: 'plans' }"
                  prepend-icon="mdi-format-list-bulleted"
                  title="Toate planurile"
                  subtitle="Planuri alimentare pe 1, 5 sau 7 zile"
                />
                <v-divider class="my-1" />
                <v-list-subheader>Recomandare</v-list-subheader>
                <v-list-item
                  :to="{ name: 'planQuiz' }"
                  prepend-icon="mdi-lightbulb-on-outline"
                  title="Quiz recomandare"
                  subtitle="Răspunzi pe pași și primești variante potrivite"
                />
                <v-divider class="my-1" />
                <v-list-subheader>Personalizare</v-list-subheader>
                <v-list-item
                  :to="{ name: 'plan' }"
                  prepend-icon="mdi-calendar-edit"
                  title="Plan personalizat"
                  subtitle="Construiești o zi alimentară din mesele din meniu"
                />
              </v-list>
            </v-menu>

            <v-menu>
              <template #activator="{ props }">
                <v-btn variant="text" v-bind="props" append-icon="mdi-chevron-down" prepend-icon="mdi-information-outline">
                  Info
                </v-btn>
              </template>

              <v-list density="compact" nav min-width="260" class="nav-menu-card">
                <v-list-item
                  :to="{ name: 'howItWorks' }"
                  prepend-icon="mdi-help-circle-outline"
                  title="Cum funcționează"
                  subtitle="Pașii de comandă și livrare"
                />
                <v-list-item
                  :to="{ name: 'about' }"
                  prepend-icon="mdi-information-outline"
                  title="Despre CalenDiet"
                  subtitle="Concept, valori și livrare"
                />
                <v-list-item
                  :to="{ name: 'contact' }"
                  prepend-icon="mdi-email-outline"
                  title="Contact"
                  subtitle="Suport, program și hartă"
                />
              </v-list>
            </v-menu>

            <v-menu>
              <template #activator="{ props }">
                <v-btn variant="text" v-bind="props" append-icon="mdi-chevron-down" prepend-icon="mdi-account-circle-outline">
                  Cont
                </v-btn>
              </template>

              <v-list density="compact" nav min-width="280" class="nav-menu-card">
                <v-list-item
                  :to="{ name: 'profile' }"
                  prepend-icon="mdi-account-heart-outline"
                  title="Profilul meu"
                  subtitle="Date personale și preferințe alimentare"
                />
                <v-list-item
                  :to="{ name: 'addresses' }"
                  prepend-icon="mdi-map-marker-outline"
                  title="Adrese de livrare"
                  subtitle="Adrese salvate pentru checkout"
                />
                <v-list-item
                  :to="{ name: 'orders' }"
                  prepend-icon="mdi-receipt-text-outline"
                  title="Comenzile mele"
                  subtitle="Istoric, status și document comandă"
                />
                <v-list-item
                  :to="{ name: 'favorites' }"
                  prepend-icon="mdi-star-outline"
                  title="Mese favorite"
                />
                <v-divider />
                <v-list-item prepend-icon="mdi-logout" title="Logout" @click="logout" />
              </v-list>
            </v-menu>

            <v-menu v-if="auth.isAdmin">
              <template #activator="{ props }">
                <v-btn variant="text" v-bind="props" append-icon="mdi-chevron-down" prepend-icon="mdi-shield-crown-outline">
                  Admin
                </v-btn>
              </template>

              <v-list density="compact" nav min-width="280" class="nav-menu-card">
                <v-list-item :to="{ name: 'admin' }" prepend-icon="mdi-view-dashboard-outline" title="Dashboard admin" subtitle="Comenzi, mese, utilizatori" />
                <v-list-item :to="{ name: 'adminPlans' }" prepend-icon="mdi-calendar-edit" title="Administrare planuri" subtitle="Planuri din Firestore" />
                <v-list-item :to="{ name: 'adminNewsletter' }" prepend-icon="mdi-email-newsletter" title="Newsletter" subtitle="Abonați și export CSV" />
                <v-list-item :to="{ name: 'adminSettings' }" prepend-icon="mdi-tune-variant" title="Setări platformă" subtitle="Taxe, praguri și livrare" />
                <v-list-item :to="{ name: 'adminPromoCodes' }" prepend-icon="mdi-ticket-percent-outline" title="Promoții" subtitle="Coduri reducere pentru checkout" />
              </v-list>
            </v-menu>
          </div>

          <v-menu>
            <template #activator="{ props }">
              <v-btn class="d-md-none" icon="mdi-menu" variant="text" v-bind="props" />
            </template>
            <v-list density="compact" nav min-width="290" class="nav-menu-card">
              <v-list-item :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife" title="Meniu" />
              <v-list-subheader>Planuri</v-list-subheader>
              <v-list-item :to="{ name: 'plans' }" prepend-icon="mdi-format-list-bulleted" title="Planuri prestabilite" />
              <v-list-item :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline" title="Quiz recomandare" />
              <v-list-item :to="{ name: 'plan' }" prepend-icon="mdi-calendar-edit" title="Plan personalizat" />
              <v-divider />
              <v-list-item :to="{ name: 'profile' }" prepend-icon="mdi-account-heart-outline" title="Profil" />
              <v-list-item :to="{ name: 'addresses' }" prepend-icon="mdi-map-marker-outline" title="Adrese livrare" />
              <v-list-item :to="{ name: 'orders' }" prepend-icon="mdi-receipt-text-outline" title="Comenzi" />
              <v-list-item :to="{ name: 'favorites' }" prepend-icon="mdi-star-outline" title="Favorite" />
              <v-divider />
              <v-list-item :to="{ name: 'howItWorks' }" prepend-icon="mdi-help-circle-outline" title="Cum funcționează" />
              <v-list-item :to="{ name: 'about' }" prepend-icon="mdi-information-outline" title="Despre" />
              <v-list-item :to="{ name: 'contact' }" prepend-icon="mdi-email-outline" title="Contact" />
              <template v-if="auth.isAdmin">
                <v-divider />
                <v-list-item :to="{ name: 'admin' }" prepend-icon="mdi-shield-crown-outline" title="Admin" />
                <v-list-item :to="{ name: 'adminPlans' }" prepend-icon="mdi-calendar-edit" title="Admin planuri" />
                <v-list-item :to="{ name: 'adminNewsletter' }" prepend-icon="mdi-email-newsletter" title="Admin newsletter" />
                <v-list-item :to="{ name: 'adminSettings' }" prepend-icon="mdi-tune-variant" title="Admin setări" />
                <v-list-item :to="{ name: 'adminPromoCodes' }" prepend-icon="mdi-ticket-percent-outline" title="Admin promoții" />
              </template>
              <v-divider />
              <v-list-item prepend-icon="mdi-logout" title="Logout" @click="logout" />
            </v-list>
          </v-menu>

          <v-btn variant="tonal" :to="{ name: 'cart' }" class="cart-btn" aria-label="Coș">
            <v-badge :content="cart.totalItems" :model-value="cart.totalItems > 0" color="primary" floating>
              <v-icon icon="mdi-cart-outline" />
            </v-badge>
            <span class="d-none d-lg-inline ml-2">Coș</span>
          </v-btn>
        </template>
      </v-container>
    </v-app-bar>

    <v-main :class="['app-main', { 'app-main--document': hideShell }]">
      <v-container :fluid="!hideShell" :class="hideShell ? 'pa-0 document-content' : 'py-6 py-md-8 app-content'">
        <RouterView />
      </v-container>
    </v-main>

    <AppFooter v-if="!hideShell" />
  </v-app>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { RouterLink, RouterView, useRoute, useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth";
import { useCartStore } from "./stores/cart";
import AppFooter from "./components/AppFooter.vue";
import calendietLogo from "./assets/calendiet-logo.png";

const auth = useAuthStore();
const cart = useCartStore();
const router = useRouter();
const route = useRoute();
const hideShell = computed(() => Boolean(route.meta?.hideShell));
const routeThemeClass = computed(() => {
  const name = String(route.name || "");
  if (["recipes", "recipeDetails", "cart", "checkout"].includes(name)) return "app-shell--menu";
  if (["plans", "planDetails", "planQuiz", "plan"].includes(name)) return "app-shell--plans";
  if (["howItWorks", "about", "contact"].includes(name)) return "app-shell--info";
  if (["profile", "orders", "addresses", "favorites"].includes(name)) return "app-shell--account";
  if (name.startsWith("admin")) return "app-shell--admin";
  return "app-shell--home";
});

async function logout() {
  await auth.logout();
  router.replace({ name: "login" });
}

onMounted(() => {
  cart.loadFromStorage();
  cart.loadPricingSettings();
});
</script>

<style>
html, body, #app { height: 100%; }

.app-shell,
.app-main {
  min-height: 100vh;
  background:
    radial-gradient(circle at 9% 8%, rgba(68, 178, 111, 0.24), transparent 36rem),
    radial-gradient(circle at 88% 12%, rgba(255, 184, 77, 0.16), transparent 32rem),
    radial-gradient(circle at 62% 88%, rgba(48, 145, 255, 0.08), transparent 30rem),
    linear-gradient(135deg, rgba(8, 16, 12, 0.99), rgba(10, 10, 10, 0.98) 45%, rgba(18, 13, 8, 0.98));
}

.app-bar {
  backdrop-filter: blur(18px);
  background: rgba(13, 14, 13, 0.9) !important;
  border-bottom-color: rgba(255, 255, 255, 0.08) !important;
}

.brand-link {
  display: inline-flex;
  width: max-content;
  max-width: max-content;
  color: inherit;
  text-decoration: none !important;
  cursor: pointer;
  align-items: center;
}

.brand-logo-image {
  display: block;
  width: auto;
  height: 66px;
  max-width: 135px;
  object-fit: contain;
  object-position: left center;
  filter: brightness(1.18) saturate(1.08) drop-shadow(0 0 14px rgba(31, 143, 255, 0.18));
}

.nav-actions .v-btn { letter-spacing: 0.02em; font-size: 0.98rem; min-height: 42px; }
.nav-primary { background: rgba(var(--v-theme-primary), 0.18) !important; border: 1px solid rgba(var(--v-theme-primary), 0.28); }
.nav-menu-card { background: rgba(25, 27, 25, 0.98) !important; backdrop-filter: blur(18px); }
.cart-btn { min-width: 64px; font-size: 0.98rem; min-height: 42px; }
.app-content { max-width: 1480px; }
.app-shell--document, .app-main--document { background: #f6f3ec !important; }
.document-content { max-width: none !important; min-height: 100vh; }


.app-shell--home, .app-shell--home .app-main {
  background:
    radial-gradient(circle at 10% 10%, rgba(68, 178, 111, 0.28), transparent 34rem),
    radial-gradient(circle at 90% 12%, rgba(255, 184, 77, 0.12), transparent 34rem),
    linear-gradient(135deg, rgba(8, 16, 12, 0.99), rgba(10, 10, 10, 0.98) 52%, rgba(18, 13, 8, 0.98));
}
.app-shell--menu, .app-shell--menu .app-main {
  background:
    radial-gradient(circle at 8% 12%, rgba(69, 179, 116, 0.22), transparent 34rem),
    radial-gradient(circle at 90% 18%, rgba(31, 143, 255, 0.12), transparent 34rem),
    linear-gradient(135deg, rgba(7, 14, 12, 0.99), rgba(9, 10, 10, 0.98));
}
.app-shell--plans, .app-shell--plans .app-main {
  background:
    radial-gradient(circle at 12% 14%, rgba(255, 184, 77, 0.17), transparent 34rem),
    radial-gradient(circle at 88% 20%, rgba(75, 151, 255, 0.15), transparent 32rem),
    linear-gradient(135deg, rgba(13, 11, 9, 0.99), rgba(8, 11, 12, 0.98));
}
.app-shell--info, .app-shell--info .app-main {
  background:
    radial-gradient(circle at 8% 10%, rgba(66, 165, 245, 0.18), transparent 34rem),
    radial-gradient(circle at 84% 18%, rgba(93, 214, 137, 0.16), transparent 34rem),
    linear-gradient(135deg, rgba(8, 12, 16, 0.99), rgba(10, 10, 10, 0.98));
}
.app-shell--account, .app-shell--account .app-main {
  background:
    radial-gradient(circle at 12% 12%, rgba(128, 86, 255, 0.16), transparent 34rem),
    radial-gradient(circle at 92% 18%, rgba(44, 180, 118, 0.13), transparent 34rem),
    linear-gradient(135deg, rgba(11, 10, 15, 0.99), rgba(10, 10, 10, 0.98));
}
.app-shell--admin, .app-shell--admin .app-main {
  background:
    radial-gradient(circle at 10% 12%, rgba(255, 122, 89, 0.12), transparent 32rem),
    radial-gradient(circle at 90% 14%, rgba(39, 155, 255, 0.14), transparent 34rem),
    linear-gradient(135deg, rgba(14, 11, 10, 0.99), rgba(9, 10, 12, 0.98));
}

@media (max-width: 760px) {
  .app-content { padding-left: 14px !important; padding-right: 14px !important; }
  .brand-logo-image { height: 56px; max-width: 112px; }
}
</style>
