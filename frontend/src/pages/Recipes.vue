<template>
  <div class="menu-page">
    <section class="menu-hero mb-6">
      <div class="d-flex align-start justify-space-between ga-4 flex-wrap">
        <div>
          <div class="page-kicker mb-3">
            <v-icon icon="mdi-silverware-fork-knife" size="18" />
            Catalog mese
          </div>
          <h1 class="menu-title mb-2">Meniu CalenDiet</h1>
          <p class="menu-subtitle mb-0">
            Alege mese individuale, compară valorile nutriționale și adaugă-le în coș pentru checkout sau plată online.
          </p>
        </div>

        <v-card class="cart-summary-card" rounded="xl" variant="tonal" :to="{ name: 'cart' }">
          <v-card-text class="d-flex align-center ga-3">
            <v-avatar color="primary" variant="tonal"><v-icon icon="mdi-cart-outline" /></v-avatar>
            <div>
              <div class="text-caption text-medium-emphasis">Coș curent</div>
              <div class="font-weight-bold">{{ cart.totalItems }} produse · {{ formatPrice(cart.total) }}</div>
            </div>
          </v-card-text>
        </v-card>
      </div>
    </section>

    <v-alert v-if="activePlan" type="info" variant="tonal" class="mb-5 plan-context-alert" rounded="xl">
      <div class="d-flex flex-wrap align-center ga-3">
        <v-avatar color="info" variant="tonal" size="44"><v-icon :icon="activePlan.icon || 'mdi-calendar-heart'" /></v-avatar>
        <div class="flex-grow-1">
          <div class="font-weight-bold">Meniu pentru planul {{ activePlan.name }}</div>
          <div class="text-body-2">{{ activePlan.guidance || activePlan.description }} Selectează mesele concrete și adaugă-le în coș.</div>
        </div>
        <v-chip label variant="tonal">{{ activePlan.estimatedCalories }} kcal/zi</v-chip>
        <v-chip label variant="tonal">{{ activePlan.mealsPerDay }} mese/zi</v-chip>
      </div>
    </v-alert>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" rounded="lg">{{ error }}</v-alert>
    <v-alert v-if="addedMessage" type="success" variant="tonal" class="mb-4" rounded="lg">{{ addedMessage }}</v-alert>

    <div class="menu-catalog-layout">
      <aside class="menu-sidebar">
        <div class="sidebar-sticky">
          <RecipeFilters mode="catalog" layout="vertical" v-model="filters" />
          <v-btn
            v-if="recipes.length > 0"
            class="mt-3 reset-filters-main"
            block
            variant="tonal"
            prepend-icon="mdi-filter-remove-outline"
            @click="resetFilters"
          >
            Resetează filtre
          </v-btn>
        </div>
      </aside>

      <main class="menu-results">
        <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
          <div>
            <div class="text-h6 font-weight-bold">{{ filtered.length }} mese afișate</div>
            <div class="text-body-2 text-medium-emphasis">Alege masa potrivită și verifică valorile nutriționale.</div>
          </div>
        </div>

        <v-skeleton-loader v-if="loading" type="card, card, card" />

        <v-row v-else>
          <v-col v-for="r in filtered" :key="r.id" cols="12" sm="6" xl="4">
            <v-card rounded="xl" elevation="10" class="meal-card h-100 d-flex flex-column" @click="go(r.id)">
              <div class="meal-image-wrap">
                <v-img :src="r.imageUrl || fallback" height="210" cover />
                <div class="meal-image-gradient" />
                <v-btn icon variant="flat" size="small" class="fav-btn" :color="isFav(r.id) ? 'warning' : undefined" @click.stop="toggleFav(r.id)">
                  <v-icon>{{ isFav(r.id) ? 'mdi-star' : 'mdi-star-outline' }}</v-icon>
                </v-btn>
                <div class="price-pill">{{ formatPrice(getPrice(r)) }}</div>
              </div>

              <v-card-text class="flex-grow-1 pb-2">
                <div class="d-flex flex-wrap ga-2 mb-3">
                  <v-chip v-for="t in (r.mealTypes || [])" :key="t" size="x-small" label color="primary" variant="tonal">{{ labelMeal(t) }}</v-chip>
                  <v-chip v-if="r.category" size="x-small" label variant="tonal">{{ r.category }}</v-chip>
                </div>

                <div class="text-h6 font-weight-bold mb-2 line-clamp-2">{{ r.name }}</div>
                <p class="text-body-2 text-medium-emphasis mb-4 line-clamp-3">
                  {{ r.description || 'Masă CalenDiet cu ingrediente selectate și valori nutriționale evidențiate pentru comandă.' }}
                </p>

                <div class="nutrition-grid mb-3">
                  <div><strong>{{ r.calories ?? 0 }}</strong><span>kcal</span></div>
                  <div><strong>{{ r.protein ?? 0 }}g</strong><span>proteină</span></div>
                  <div><strong>{{ r.carbs ?? 0 }}g</strong><span>carbo</span></div>
                  <div><strong>{{ r.fiber ?? 0 }}g</strong><span>fibre</span></div>
                </div>

                <div v-if="Array.isArray(r.allergens) && r.allergens.length" class="text-caption text-medium-emphasis">
                  Alergeni: {{ r.allergens.slice(0, 3).join(', ') }}
                </div>
              </v-card-text>

              <v-card-actions class="px-4 pb-4 pt-1">
                <v-btn variant="tonal" @click.stop="go(r.id)">Detalii</v-btn>
                <v-spacer />
                <v-btn color="primary" variant="flat" prepend-icon="mdi-cart-plus" @click.stop="addToCart(r)">Adaugă</v-btn>
              </v-card-actions>
            </v-card>
          </v-col>

          <v-col v-if="filtered.length === 0" cols="12">
            <v-card rounded="xl" elevation="8" class="pa-8 text-center empty-state-card">
              <v-icon icon="mdi-food-off-outline" size="64" class="mb-3" />
              <div class="text-h6 font-weight-bold mb-2">{{ recipes.length === 0 ? 'Nu există mese în meniu' : 'Nu există mese pentru filtrele selectate' }}</div>
              <div class="text-medium-emphasis mb-4">
                <span v-if="recipes.length === 0 && auth.isAdmin">Adaugă mese din zona de Admin sau rulează seed-ul CalenDiet pentru a popula catalogul.</span>
                <span v-else-if="recipes.length === 0">Momentan nu există mese disponibile pentru comandă.</span>
                <span v-else>Resetează căutarea sau schimbă intervalul de calorii pentru a vedea mai multe rezultate.</span>
              </div>
              <v-btn v-if="auth.isAdmin && recipes.length === 0" color="primary" variant="flat" :to="{ name: 'admin' }">Mergi la Admin</v-btn>
              <v-btn v-else-if="recipes.length > 0" variant="tonal" @click="resetFilters">Resetează filtrele</v-btn>
            </v-card>
          </v-col>
        </v-row>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useRecipesStore } from "../stores/recipes";
import { useCartStore } from "../stores/cart";
import RecipeFilters from "../components/RecipeFilters.vue";
import { getPlanById, getSelectedPlanId } from "../utils/planCatalog";
import { listMealPlans } from "../services/mealPlans.service";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const recipesStore = useRecipesStore();
const cart = useCartStore();

const fallback = "https://picsum.photos/800/500?random=3";
const addedMessage = ref("");
let addedTimer = null;

const loading = computed(() => recipesStore.loading);
const error = computed(() => recipesStore.error);
const recipes = computed(() => recipesStore.items);
const mealPlans = ref([]);

const activePlan = computed(() => {
  const idFromQuery = typeof route.query.plan === "string" ? route.query.plan : null;
  return getPlanById(idFromQuery || getSelectedPlanId(), mealPlans.value);
});

const filters = ref({ query: "", mealType: null, preference: "__all__", calRange: [0, 2000], maxPrice: 200, sortBy: "recommended" });

function labelMeal(t) {
  if (t === "breakfast") return "Mic dejun";
  if (t === "lunch") return "Prânz";
  if (t === "dinner") return "Cină";
  if (t === "snack") return "Gustare";
  return t;
}

function getPrice(meal) { return Number(meal?.price ?? meal?.priceRon ?? meal?.priceLei ?? 0); }
function getPopularityScore(meal) {
  return Number(
    meal?.popularityScore
      ?? meal?.ordersCount
      ?? meal?.orderCount
      ?? meal?.soldCount
      ?? meal?.timesOrdered
      ?? 0
  );
}
function getRecommendationScore(meal) {
  const popularity = getPopularityScore(meal);
  const protein = Number(meal?.protein ?? 0);
  const calories = Number(meal?.calories ?? 0);
  const price = getPrice(meal);
  const tags = Array.isArray(meal?.tags) ? meal.tags.join(" ").toLowerCase() : "";

  let score = popularity * 2 + protein * 0.35 - calories * 0.006 - price * 0.03;
  if (tags.includes("balanced")) score += 4;
  if (tags.includes("high protein")) score += 3;
  if (tags.includes("fresh") || tags.includes("proasp")) score += 2;
  return score;
}
function sortByName(a, b) { return (a.name || "").localeCompare(b.name || ""); }
function formatPrice(value) { return `${Number(value || 0).toFixed(2)} lei`; }
function textBag(meal) {
  return [
    meal?.name,
    meal?.description,
    meal?.category,
    ...(Array.isArray(meal?.ingredients) ? meal.ingredients : []),
    ...(Array.isArray(meal?.tags) ? meal.tags : []),
    ...(Array.isArray(meal?.mealTypes) ? meal.mealTypes : []),
  ].join(" ").toLowerCase();
}
function matchesPreference(meal, preference) {
  if (!preference || preference === "__all__") return true;
  const bag = textBag(meal);
  const protein = Number(meal?.protein || 0);
  const carbs = Number(meal?.carbs || 0);
  const calories = Number(meal?.calories || 0);
  if (preference === "high_protein") return protein >= 30 || bag.includes("high protein") || bag.includes("protein");
  if (preference === "vegetarian") return bag.includes("vegetarian") || bag.includes("vegan") || bag.includes("tofu") || bag.includes("năut") || bag.includes("naut");
  if (preference === "low_carb") return carbs <= 35 || bag.includes("low carb") || bag.includes("carbohidrați reduși") || bag.includes("carbohidrati redusi");
  if (preference === "weight_loss") return calories <= 600 || bag.includes("weight loss") || bag.includes("slăbit") || bag.includes("slabit");
  return true;
}

const filtered = computed(() => {
  let list = [...recipes.value];
  const q = (filters.value.query || "").toLowerCase().trim();
  if (q) {
    list = list.filter((r) => {
      const searchable = [r.name, r.description, r.category, ...(Array.isArray(r.ingredients) ? r.ingredients : []), ...(Array.isArray(r.tags) ? r.tags : [])].join(" ").toLowerCase();
      return searchable.includes(q);
    });
  }
  if (filters.value.mealType) list = list.filter((r) => (r.mealTypes || []).includes(filters.value.mealType));
  const [minC, maxC] = filters.value.calRange || [0, 2000];
  list = list.filter((r) => Number(r.calories ?? 0) >= minC && Number(r.calories ?? 0) <= maxC);
  list = list.filter((r) => getPrice(r) <= Number(filters.value.maxPrice || 200));
  list = list.filter((r) => matchesPreference(r, filters.value.preference));

  switch (filters.value.sortBy) {
    case "popular":
      list.sort((a,b)=>getPopularityScore(b)-getPopularityScore(a) || sortByName(a,b));
      break;
    case "price_asc":
      list.sort((a,b)=>getPrice(a)-getPrice(b) || sortByName(a,b));
      break;
    case "price_desc":
      list.sort((a,b)=>getPrice(b)-getPrice(a) || sortByName(a,b));
      break;
    case "cal_asc":
      list.sort((a,b)=>Number(a.calories??0)-Number(b.calories??0) || sortByName(a,b));
      break;
    case "protein_desc":
      list.sort((a,b)=>Number(b.protein??0)-Number(a.protein??0) || sortByName(a,b));
      break;
    case "recommended":
    default:
      list.sort((a,b)=>getRecommendationScore(b)-getRecommendationScore(a) || sortByName(a,b));
  }
  return list;
});

function go(id) { router.push({ name: "recipeDetails", params: { id } }); }
function resetFilters() { filters.value = { query: "", mealType: null, preference: "__all__", calRange: [0, 2000], maxPrice: 200, sortBy: "recommended" }; }
function addToCart(meal) {
  cart.addItem(meal, 1);
  addedMessage.value = `„${meal.name}” a fost adăugată în coș.`;
  clearTimeout(addedTimer);
  addedTimer = setTimeout(() => { addedMessage.value = ""; }, 1800);
}
function isFav(id) { return Array.isArray(auth.favorites) && auth.favorites.includes(id); }
async function toggleFav(recipeId) {
  if (!auth.user?.uid) return;
  try { await auth.toggleFavorite(recipeId); } catch (e) { console.error("Favorite toggle failed:", e); }
}

onMounted(async () => {
  cart.loadFromStorage();
  await recipesStore.load();
  try { mealPlans.value = await listMealPlans(); } catch { mealPlans.value = []; }
});
</script>

<style scoped>
.menu-page { width: 100%; }
.menu-hero { padding: clamp(24px, 4vw, 42px); border-radius: 30px; background: linear-gradient(135deg, rgba(23, 37, 28, 0.92), rgba(12, 13, 12, 0.9)), radial-gradient(circle at right top, rgba(97, 210, 128, 0.2), transparent 24rem); border: 1px solid rgba(255, 255, 255, 0.08); }
.menu-title { font-size: clamp(2.1rem, 5vw, 4.4rem); line-height: 0.98; font-weight: 900; letter-spacing: -0.055em; }
.menu-subtitle { max-width: 740px; color: rgba(255, 255, 255, 0.66); font-size: 1.04rem; }
.cart-summary-card { min-width: min(100%, 330px); background: rgba(255, 255, 255, 0.06) !important; border: 1px solid rgba(255, 255, 255, 0.08); }
.plan-context-alert { border: 1px solid rgba(33, 150, 243, 0.25); }
.menu-catalog-layout { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 24px; align-items: start; }
.menu-sidebar { min-width: 0; }
.menu-results { overflow: visible; max-height: none; padding-right: 0; }
.sidebar-sticky { position: sticky; top: 104px; max-height: none; overflow: visible; padding: 0; border-radius: 26px; background: transparent; border: 0; }
.meal-card { overflow: hidden; cursor: pointer; transition: transform 0.18s ease, border-color 0.18s ease; border: 1px solid rgba(255, 255, 255, 0.07); background: rgba(255, 255, 255, 0.045) !important; }
.meal-card:hover { transform: translateY(-4px); border-color: rgba(var(--v-theme-primary), 0.42); }
.meal-image-wrap { position: relative; }
.meal-image-gradient { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0.68)); pointer-events: none; }
.fav-btn { position: absolute; top: 10px; right: 10px; z-index: 2; }
.price-pill { position: absolute; left: 12px; bottom: 12px; z-index: 2; padding: 7px 12px; border-radius: 999px; background: rgba(12, 12, 12, 0.82); border: 1px solid rgba(255, 255, 255, 0.14); font-weight: 800; }
.nutrition-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.nutrition-grid > div { padding: 10px 8px; border-radius: 14px; background: rgba(255, 255, 255, 0.055); text-align: center; }
.nutrition-grid strong, .nutrition-grid span { display: block; }
.nutrition-grid span { margin-top: 2px; font-size: 0.72rem; color: rgba(255, 255, 255, 0.58); }
.line-clamp-2, .line-clamp-3 { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
.line-clamp-2 { -webkit-line-clamp: 2; }
.line-clamp-3 { -webkit-line-clamp: 3; }
.empty-state-card { background: rgba(255, 255, 255, 0.045) !important; }
.reset-filters-main { min-height: 46px; font-weight: 900; }
@media (max-width: 1100px) { .menu-catalog-layout { grid-template-columns: 1fr; } .sidebar-sticky { position: static; } }
</style>
