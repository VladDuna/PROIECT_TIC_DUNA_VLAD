<template>
  <div class="plan-details-page">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mb-4" :to="{ name: 'plans' }">
      Înapoi la planuri
    </v-btn>

    <v-alert v-if="error" type="warning" variant="tonal" rounded="xl" class="mb-5">
      {{ error }}
    </v-alert>

    <v-skeleton-loader v-if="loading" type="image, article, card, card" />

    <template v-else-if="plan">
      <section class="plan-detail-hero mb-6">
        <v-row align="center" class="ga-0">
          <v-col cols="12" lg="7">
            <div class="page-kicker mb-3">
              <v-icon :icon="plan.icon || 'mdi-calendar-heart'" size="18" />
              Plan alimentar prestabilit
            </div>

            <h1 class="plan-detail-title mb-3">{{ plan.name }}</h1>

            <p class="plan-detail-subtitle mb-5">
              {{ plan.description }}
            </p>

            <div class="d-flex flex-wrap ga-2 mb-5">
              <v-chip color="primary" variant="flat" label>
                {{ plan.goal || 'Obiectiv alimentar' }}
              </v-chip>
              <v-chip variant="tonal" label>
                {{ plan.estimatedCalories || 0 }} kcal/zi
              </v-chip>
              <v-chip variant="tonal" label>
                {{ plan.mealsPerDay || 3 }} mese/zi
              </v-chip>
              <v-chip variant="tonal" label>
                de la {{ formatPrice(plan.estimatedPricePerDay) }}/zi
              </v-chip>
            </div>

            <div class="d-flex flex-wrap ga-2">
              <v-btn color="primary" variant="flat" size="large" prepend-icon="mdi-cart-plus" @click="addSelectedPlan">
                Adaugă planul în coș
              </v-btn>
              <v-btn color="primary" variant="tonal" size="large" prepend-icon="mdi-silverware-fork-knife" @click="goToMenu">
                Vezi mese compatibile
              </v-btn>
              <v-btn variant="text" size="large" prepend-icon="mdi-calendar-edit" @click="goToCustomPlan">
                Personalizează
              </v-btn>
            </div>
          </v-col>

          <v-col cols="12" lg="5">
            <v-card rounded="xl" elevation="12" class="overflow-hidden hero-image-card">
              <v-img :src="plan.imageUrl || fallbackImage" height="360" cover />
            </v-card>
          </v-col>
        </v-row>
      </section>

      <v-row align="start">
        <v-col cols="12" lg="8">
          <v-card rounded="xl" elevation="10" class="mb-5 glass-card">
            <v-card-title class="d-flex align-center ga-2 font-weight-bold">
              <v-icon icon="mdi-calendar-clock" />
              Configurare comandă plan
            </v-card-title>
            <v-card-subtitle>
              Alege durata și prima zi de livrare. Planul intră în coș ca pachet alimentar și poate fi finalizat la checkout.
            </v-card-subtitle>

            <v-card-text>
              <v-row>
                <v-col cols="12" md="4">
                  <v-select
                    v-model="selectedDuration"
                    :items="durationOptions"
                    label="Durată"
                    variant="outlined"
                    density="comfortable"
                  />
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="startDate"
                    type="date"
                    label="Prima livrare"
                    variant="outlined"
                    density="comfortable"
                    :min="today"
                  />
                </v-col>
                <v-col cols="12" md="4">
                  <v-select
                    v-model="deliveryWindow"
                    :items="deliveryWindowOptions"
                    label="Interval preferat"
                    variant="outlined"
                    density="comfortable"
                  />
                </v-col>
              </v-row>

              <v-alert type="info" variant="tonal" rounded="lg" class="mb-4">
                Planul selectat costă <strong>{{ formatPrice(selectedPrice) }}</strong> pentru
                <strong>{{ selectedDuration }}</strong> {{ selectedDuration === 1 ? 'zi' : 'zile' }}.
                În coș va fi păstrată și data primei livrări.
              </v-alert>

              <div class="plan-schedule-grid">
                <v-card v-for="day in previewDays" :key="day.day" rounded="lg" variant="tonal" class="pa-3">
                  <div class="text-caption text-medium-emphasis">Ziua {{ day.day }}</div>
                  <div class="font-weight-bold mb-2">{{ day.dateLabel }}</div>
                  <div class="d-flex flex-column ga-2">
                    <div v-for="meal in day.meals" :key="`${day.day}-${meal}`" class="schedule-meal">
                      <v-icon icon="mdi-food-variant" size="16" />
                      <span>{{ meal }}</span>
                    </div>
                  </div>
                </v-card>
              </div>
            </v-card-text>
          </v-card>

          <v-card rounded="xl" elevation="10" class="glass-card mb-5">
            <v-card-title class="font-weight-bold d-flex align-center ga-2">
              <v-icon icon="mdi-food-apple-outline" />
              Mese recomandate pentru acest plan
            </v-card-title>
            <v-card-subtitle>
              Aceste mese sunt legate de plan prin seed/Firebase și pot fi adăugate individual în coș.
            </v-card-subtitle>

            <v-card-text>
              <v-row v-if="recommendedMeals.length" dense>
                <v-col v-for="meal in recommendedMeals" :key="meal.id" cols="12" md="6">
                  <v-card rounded="xl" class="h-100 recommended-meal-card" variant="tonal">
                    <div class="d-flex ga-3 pa-3">
                      <v-avatar rounded="lg" size="86">
                        <v-img :src="meal.imageUrl || mealFallback" cover />
                      </v-avatar>
                      <div class="flex-grow-1 min-w-0">
                        <div class="font-weight-bold line-clamp-2">{{ meal.name }}</div>
                        <div class="text-caption text-medium-emphasis mb-2">
                          {{ meal.calories || 0 }} kcal · {{ meal.protein || 0 }}g proteine · {{ formatPrice(meal.price) }}
                        </div>
                        <div class="d-flex flex-wrap ga-2">
                          <v-btn size="small" variant="tonal" @click="openMeal(meal.id)">
                            Detalii
                          </v-btn>
                          <v-btn size="small" color="primary" variant="flat" @click="addMeal(meal)">
                            Adaugă
                          </v-btn>
                        </div>
                      </div>
                    </div>
                  </v-card>
                </v-col>
              </v-row>

              <v-card v-else rounded="xl" variant="tonal" class="pa-6 text-center">
                <v-icon icon="mdi-food-off-outline" size="52" class="mb-2" />
                <div class="font-weight-bold mb-1">Nu am găsit mese recomandate</div>
                <div class="text-body-2 text-medium-emphasis mb-3">
                  Poți vedea tot meniul și filtra manual mesele compatibile cu planul.
                </div>
                <v-btn color="primary" variant="flat" @click="goToMenu">Deschide Meniul</v-btn>
              </v-card>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card rounded="xl" elevation="10" class="pa-4 glass-card sticky-summary">
            <div class="text-h6 font-weight-bold mb-1">Sumar plan</div>
            <div class="text-body-2 text-medium-emphasis mb-4">
              Informații utile pentru comandă și documentație.
            </div>

            <div class="summary-row">
              <span>Obiectiv</span>
              <strong>{{ plan.goal || '-' }}</strong>
            </div>
            <div class="summary-row">
              <span>Calorii estimate</span>
              <strong>{{ plan.estimatedCalories || 0 }} kcal/zi</strong>
            </div>
            <div class="summary-row">
              <span>Mese pe zi</span>
              <strong>{{ plan.mealsPerDay || 3 }}</strong>
            </div>
            <div class="summary-row">
              <span>Durată aleasă</span>
              <strong>{{ selectedDuration }} {{ selectedDuration === 1 ? 'zi' : 'zile' }}</strong>
            </div>
            <div class="summary-row">
              <span>Total pachet</span>
              <strong>{{ formatPrice(selectedPrice) }}</strong>
            </div>

            <v-divider class="my-4" />

            <div class="text-subtitle-2 font-weight-bold mb-2">Beneficii</div>
            <div class="d-flex flex-wrap ga-2 mb-4">
              <v-chip v-for="benefit in normalizedList(plan.benefits)" :key="benefit" size="small" label variant="tonal">
                {{ benefit }}
              </v-chip>
              <v-chip v-if="!normalizedList(plan.benefits).length" size="small" label variant="tonal">
                flexibil
              </v-chip>
            </div>

            <div class="text-subtitle-2 font-weight-bold mb-2">Direcție alimentară</div>
            <p class="text-body-2 text-medium-emphasis mb-4">
              {{ plan.guidance || 'Alege mesele care se potrivesc cel mai bine obiectivului tău și ajustează cantitatea în coș.' }}
            </p>

            <v-btn color="primary" variant="flat" block size="large" prepend-icon="mdi-cart-plus" @click="addSelectedPlan">
              Adaugă în coș
            </v-btn>
            <v-btn variant="tonal" block class="mt-2" prepend-icon="mdi-cart-outline" :to="{ name: 'cart' }">
              Vezi coșul
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <v-card v-else rounded="xl" variant="tonal" class="pa-8 text-center">
      <v-icon icon="mdi-calendar-remove-outline" size="58" class="mb-2" />
      <div class="text-h6 font-weight-bold mb-2">Planul nu a fost găsit</div>
      <div class="text-medium-emphasis mb-4">
        Verifică lista de planuri disponibile sau rulează seed-ul CalenDiet.
      </div>
      <v-btn color="primary" variant="flat" :to="{ name: 'plans' }">Vezi planurile</v-btn>
    </v-card>

    <v-snackbar v-model="snackbar.show" timeout="2600" :color="snackbar.color">
      {{ snackbar.message }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCartStore } from "../stores/cart";
import { getMealPlan } from "../services/mealPlans.service";
import { listRecipes } from "../services/recipes.service";
import { getPlanById, saveSelectedPlanId } from "../utils/planCatalog";

const route = useRoute();
const router = useRouter();
const cart = useCartStore();

const fallbackImage = "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1000&q=80";
const mealFallback = "https://picsum.photos/400/300?random=24";

const loading = ref(false);
const error = ref("");
const plan = ref(null);
const meals = ref([]);
const selectedDuration = ref(1);
const startDate = ref(toDateInput(new Date()));
const deliveryWindow = ref("12:00 - 14:00");
const snackbar = ref({ show: false, message: "", color: "success" });

const deliveryWindowOptions = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "18:00 - 20:00",
];

const today = computed(() => toDateInput(new Date()));

const durationOptions = computed(() => {
  if (Array.isArray(plan.value?.priceOptions) && plan.value.priceOptions.length) {
    return plan.value.priceOptions.map((option) => ({
      title: `${option.label || `${option.days} zile`} · ${formatPrice(option.price)}`,
      value: Number(option.days),
    }));
  }

  return [1, 5, 7].map((days) => ({
    title: `${days} ${days === 1 ? "zi" : "zile"} · ${formatPrice(getPriceForDuration(days))}`,
    value: days,
  }));
});

const selectedPrice = computed(() => getPriceForDuration(selectedDuration.value));

const recommendedMeals = computed(() => {
  const ids = Array.isArray(plan.value?.recommendedMealIds) ? plan.value.recommendedMealIds : [];

  if (ids.length) {
    const selected = ids
      .map((id) => meals.value.find((meal) => meal.id === id))
      .filter(Boolean);

    if (selected.length) return selected;
  }

  const tags = Array.isArray(plan.value?.tags) ? plan.value.tags.map((tag) => String(tag).toLowerCase()) : [];
  if (!tags.length) return meals.value.slice(0, 4);

  return meals.value
    .filter((meal) => {
      const mealTags = [
        meal.category,
        ...(Array.isArray(meal.dietaryTags) ? meal.dietaryTags : []),
        ...(Array.isArray(meal.tags) ? meal.tags : []),
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      return tags.some((tag) => mealTags.includes(tag));
    })
    .slice(0, 6);
});

const previewDays = computed(() => {
  const days = Math.min(Number(selectedDuration.value || 1), 7);
  const baseDate = parseInputDate(startDate.value) || new Date();
  const names = recommendedMeals.value.length
    ? recommendedMeals.value.map((meal) => meal.name)
    : normalizedList(plan.value?.examples);

  const fallbackMeals = names.length ? names : [plan.value?.name || "Plan alimentar"];

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + index);

    return {
      day: index + 1,
      dateLabel: date.toLocaleDateString("ro-RO", { weekday: "short", day: "2-digit", month: "short" }),
      meals: Array.from({ length: Number(plan.value?.mealsPerDay || 3) }, (_, mealIndex) => {
        return fallbackMeals[(index + mealIndex) % fallbackMeals.length];
      }),
    };
  });
});

function toDateInput(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseInputDate(value) {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizedList(value) {
  return Array.isArray(value) ? value : [];
}

function getPriceForDuration(days) {
  const duration = Math.max(1, Number(days || 1));
  const match = Array.isArray(plan.value?.priceOptions)
    ? plan.value.priceOptions.find((option) => Number(option.days) === duration)
    : null;

  if (match) return Number(match.price || 0);
  return Number(plan.value?.estimatedPricePerDay || 0) * duration;
}

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function openMeal(id) {
  router.push({ name: "recipeDetails", params: { id } });
}

function addMeal(meal) {
  cart.addItem(meal, 1);
  snackbar.value = { show: true, color: "success", message: `„${meal.name}” a fost adăugată în coș.` };
}

function addSelectedPlan() {
  if (!plan.value) return;

  cart.addPlan(plan.value, selectedDuration.value, 1, {
    deliveryStartDate: startDate.value,
    deliveryWindow: deliveryWindow.value,
    previewMeals: previewDays.value.map((day) => ({ day: day.day, date: day.dateLabel, meals: day.meals })),
  });

  saveSelectedPlanId(plan.value.id);
  snackbar.value = {
    show: true,
    color: "success",
    message: `Planul „${plan.value.name}” a fost adăugat în coș pentru ${selectedDuration.value} ${selectedDuration.value === 1 ? "zi" : "zile"}.`,
  };
}

function goToMenu() {
  if (plan.value?.id) saveSelectedPlanId(plan.value.id);
  router.push({ name: "recipes", query: { plan: plan.value?.id } });
}

function customizationQuery() {
  const recommendedIds = Array.isArray(plan.value?.recommendedMealIds) ? plan.value.recommendedMealIds.slice(0, 6) : [];
  const examples = normalizedList(plan.value?.examples).slice(0, 4);
  return {
    plan: plan.value?.id,
    prefill: "1",
    ...(recommendedIds.length ? { meals: recommendedIds.join(",") } : {}),
    ...(examples.length ? { examples: examples.join("|") } : {}),
    ...(plan.value?.name ? { sourceName: plan.value.name } : {}),
  };
}

function goToCustomPlan() {
  if (plan.value?.id) saveSelectedPlanId(plan.value.id);
  router.push({ name: "plan", query: customizationQuery() });
}

async function loadPlan() {
  loading.value = true;
  error.value = "";
  plan.value = null;

  const id = String(route.params.id || "");

  try {
    const [loadedPlan, loadedMeals] = await Promise.all([
      getMealPlan(id),
      listRecipes(),
    ]);

    plan.value = loadedPlan;
    meals.value = Array.isArray(loadedMeals) ? loadedMeals : [];
  } catch (e) {
    const fallbackPlan = getPlanById(id);
    plan.value = fallbackPlan;
    error.value = e?.message || "Nu am putut încărca planul din backend.";

    try {
      const loadedMeals = await listRecipes();
      meals.value = Array.isArray(loadedMeals) ? loadedMeals : [];
    } catch {
      meals.value = [];
    }
  } finally {
    selectedDuration.value = durationOptions.value[0]?.value || 1;
    loading.value = false;
  }
}

watch(() => route.params.id, loadPlan);

onMounted(() => {
  cart.loadFromStorage();
  loadPlan();
});
</script>

<style scoped>
.plan-details-page {
  width: 100%;
}

.plan-detail-hero {
  padding: clamp(24px, 4vw, 48px);
  border-radius: 32px;
  background:
    linear-gradient(135deg, rgba(23, 37, 28, 0.93), rgba(12, 13, 12, 0.92)),
    radial-gradient(circle at right top, rgba(97, 210, 128, 0.18), transparent 28rem);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.plan-detail-title {
  max-width: 820px;
  font-size: clamp(2.15rem, 5vw, 4.6rem);
  line-height: 0.98;
  font-weight: 900;
  letter-spacing: -0.055em;
}

.plan-detail-subtitle {
  max-width: 760px;
  color: rgba(255, 255, 255, 0.68);
  font-size: 1.06rem;
}

.hero-image-card,
.glass-card {
  background: rgba(255, 255, 255, 0.045) !important;
  border: 1px solid rgba(255, 255, 255, 0.075);
}

.plan-schedule-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
}

.schedule-meal {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.055);
  font-size: 0.86rem;
}

.recommended-meal-card {
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.summary-row span {
  color: rgba(255, 255, 255, 0.64);
}

.sticky-summary {
  position: sticky;
  top: 94px;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.min-w-0 {
  min-width: 0;
}
</style>
