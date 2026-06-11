<template>
  <div class="custom-plan-page">
    <section class="custom-plan-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-calendar-edit" size="18" /> Plan personalizat</div>
          <h1 class="custom-title mb-3">Construiește un plan cu nume, mese alese și livrare planificată.</h1>
          <p class="custom-subtitle mb-5">
            Alege mic dejun, prânz și cină din meniul CalenDiet, salvează planul în profil și adaugă-l în coș atunci când vrei să îl comanzi.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-btn color="primary" variant="flat" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">Vezi meniul</v-btn>
            <v-btn color="primary" variant="tonal" :to="{ name: 'plans' }" prepend-icon="mdi-calendar-heart">Planuri prestabilite</v-btn>
            <v-btn variant="text" :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline">Quiz recomandare</v-btn>
          </div>
        </v-col>
        <v-col cols="12" lg="5">
          <v-card class="custom-plan-preview" rounded="xl" elevation="12">
            <v-card-text>
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar color="primary" variant="tonal" size="56"><v-icon icon="mdi-food-variant" /></v-avatar>
                <div>
                  <div class="text-caption text-medium-emphasis">Plan în lucru</div>
                  <div class="text-h6 font-weight-black">{{ planName || 'Plan personalizat' }}</div>
                </div>
              </div>
              <div class="preview-grid">
                <div><strong>{{ selectedMeals.length }}/3</strong><span>mese alese</span></div>
                <div><strong>{{ totals.calories }}</strong><span>kcal</span></div>
                <div><strong>{{ formatPrice(customPlanPrice) }}</strong><span>preț estimat</span></div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <v-alert v-if="activePlan" type="info" variant="tonal" class="mb-4" rounded="xl">
      <div class="d-flex flex-wrap align-center ga-3">
        <v-icon :icon="activePlan.icon" />
        <div class="flex-grow-1">
          <div class="font-weight-bold">Personalizare pornită de la {{ activePlan.name }}</div>
          <div class="text-body-2">{{ activePlan.guidance }} Estimare: {{ activePlan.estimatedCalories }} kcal/zi, {{ activePlan.mealsPerDay }} mese/zi.</div>
        </div>
      </div>
    </v-alert>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">{{ success }}</v-alert>
    <v-skeleton-loader v-if="loading" type="card, card, card" />

    <div v-else class="builder-layout">
      <aside class="builder-sidebar">
        <div class="sidebar-sticky">
          <v-card rounded="xl" elevation="8" class="sidebar-card mb-4">
            <v-card-title class="font-weight-black">Setări plan</v-card-title>
            <v-card-text class="d-flex flex-column ga-3">
              <v-text-field v-model="planName" label="Numele planului" variant="outlined" density="compact" :rules="planNameRules" hide-details="auto" />
              <v-text-field v-model="selectedDate" type="date" label="Prima zi de livrare" variant="outlined" density="compact" :rules="dateRules" hide-details="auto" />
              <v-select v-model="deliveryWindow" :items="deliveryWindowOptions" label="Interval livrare" variant="outlined" density="compact" hide-details />
              <v-chip v-if="loadedPlanExists" label color="primary" variant="tonal">Există plan salvat pentru această dată</v-chip>
              <v-chip v-else label variant="tonal">Plan nou</v-chip>
            </v-card-text>
          </v-card>

          <v-card rounded="xl" elevation="8" class="sidebar-card filter-card-friendly mb-4">
            <v-card-title class="font-weight-black d-flex align-center ga-2">
              <v-icon icon="mdi-tune-variant" color="primary" />
              Filtre mese
            </v-card-title>
            <v-card-subtitle class="pb-2">
              Alege rapid preferințele pentru fiecare moment al zilei. Poți lăsa filtrele pe valorile implicite.
            </v-card-subtitle>
            <v-card-text>
              <v-expansion-panels variant="accordion" multiple class="friendly-panels">
                <v-expansion-panel v-for="section in filterSections" :key="section.key" class="friendly-panel">
                  <v-expansion-panel-title>
                    <div class="d-flex align-center ga-2 font-weight-bold">
                      <v-icon :icon="section.icon" size="20" color="primary" />
                      {{ section.title }}
                    </div>
                  </v-expansion-panel-title>
                  <v-expansion-panel-text>
                    <div class="d-flex flex-column ga-3 meal-filter-group">
                      <v-text-field
                        v-model="section.filters.query"
                        :label="`Caută pentru ${section.short}`"
                        placeholder="Ex: pui, orez, vegetarian"
                        variant="outlined"
                        density="comfortable"
                        clearable
                        hide-details
                        prepend-inner-icon="mdi-magnify"
                        class="friendly-field"
                      />

                      <v-select
                        v-model="section.filters.preference"
                        :items="preferenceItems"
                        item-title="title"
                        item-value="value"
                        label="Preferință"
                        variant="outlined"
                        density="comfortable"
                        hide-details
                        class="friendly-field"
                      />

                      <div class="friendly-slider-box">
                        <div class="slider-label-row">
                          <span>Calorii maxime</span>
                          <strong>{{ section.filters.maxCalories }} kcal</strong>
                        </div>
                        <v-slider v-model="section.filters.maxCalories" :min="300" :max="1200" :step="50" color="primary" thumb-label hide-details />
                      </div>

                      <div class="friendly-slider-box">
                        <div class="slider-label-row">
                          <span>Preț maxim</span>
                          <strong>{{ section.filters.maxPrice }} lei</strong>
                        </div>
                        <v-slider v-model="section.filters.maxPrice" :min="20" :max="120" :step="5" color="primary" thumb-label hide-details />
                      </div>

                      <v-btn block variant="tonal" prepend-icon="mdi-filter-remove-outline" @click="resetMeal(section.key)">
                        Resetează {{ section.short }}
                      </v-btn>
                    </div>
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </v-card-text>
          </v-card>

          <v-card v-if="savedCustomPlans.length" rounded="xl" elevation="8" class="sidebar-card">
            <v-card-title class="font-weight-black">Planuri salvate</v-card-title>
            <v-card-text class="d-flex flex-column ga-2">
              <v-card v-for="plan in savedCustomPlans.slice(0, 4)" :key="plan.id" rounded="lg" variant="tonal" class="pa-3">
                <div class="font-weight-bold">{{ plan.name }}</div>
                <div class="text-caption text-medium-emphasis mb-2">{{ plan.totalCalories }} kcal · {{ formatPrice(plan.price) }}</div>
                <div class="d-flex ga-2 flex-wrap">
                  <v-btn size="small" variant="tonal" @click="loadSavedCustomPlan(plan)">Încarcă</v-btn>
                  <v-btn size="small" color="primary" variant="flat" @click="addSavedPlanToCart(plan)">Adaugă</v-btn>
                </div>
              </v-card>
            </v-card-text>
          </v-card>
        </div>
      </aside>

      <main class="builder-main">
        <MealPicker title="Mic dejun" :items="breakfastItems" v-model="breakfastId" />
        <MealPicker title="Prânz" :items="lunchItems" v-model="lunchId" />
        <MealPicker title="Cină" :items="dinnerItems" v-model="dinnerId" />

        <v-card class="summary-card" rounded="xl" elevation="10">
          <v-card-title class="font-weight-bold text-center">Sumar plan personalizat</v-card-title>
          <v-card-text class="text-center text-medium-emphasis">
            {{ planName || 'Plan personalizat' }} · Data: <strong>{{ selectedDate }}</strong> · Interval: <strong>{{ deliveryWindow }}</strong>
          </v-card-text>
          <v-divider class="my-3" />

          <v-card-text class="d-flex flex-wrap justify-center ga-3">
            <v-chip label variant="tonal">Mic dejun: {{ selectedBreakfast?.name || '—' }}</v-chip>
            <v-chip label variant="tonal">Prânz: {{ selectedLunch?.name || '—' }}</v-chip>
            <v-chip label variant="tonal">Cină: {{ selectedDinner?.name || '—' }}</v-chip>
          </v-card-text>

          <v-card-text v-if="selectedMeals.length" class="pt-0">
            <v-table density="compact" class="custom-plan-table">
              <tbody>
                <tr v-for="meal in selectedMeals" :key="meal.id">
                  <td class="font-weight-medium">{{ meal.name }}</td>
                  <td class="text-right">{{ Number(meal.calories || 0) }} kcal</td>
                  <td class="text-right">{{ formatPrice(meal.price) }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>

          <v-card-text class="d-flex flex-wrap justify-center ga-3">
            <v-chip label>Total calorii: {{ totals.calories }}</v-chip>
            <v-chip label>Total proteine: {{ totals.protein }}g</v-chip>
            <v-chip label>Total carbo: {{ totals.carbs }}g</v-chip>
            <v-chip label>Total fibre: {{ totals.fiber }}g</v-chip>
            <v-chip label color="primary" variant="tonal">Preț estimat: {{ formatPrice(customPlanPrice) }}</v-chip>
          </v-card-text>

          <v-card-text v-if="nutritionGuidance" class="pt-0">
            <v-alert :type="nutritionGuidance.type" variant="tonal" rounded="lg">{{ nutritionGuidance.message }}</v-alert>
          </v-card-text>

          <v-card-actions class="justify-center pb-5 ga-3 flex-wrap">
            <v-btn color="primary" variant="tonal" :disabled="!canSave" @click="save">Salvează ziua</v-btn>
            <v-btn color="secondary" variant="tonal" :disabled="!canSave" @click="saveWeek">Aplică pentru 7 zile</v-btn>
            <v-btn color="primary" variant="flat" :disabled="!canSave" @click="saveAndAddToCart">Salvează și adaugă în coș</v-btn>
          </v-card-actions>
        </v-card>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useCartStore } from "../stores/cart";
import { listRecipes } from "../services/recipes.service";
import { savePlanForDate, getPlanForDate, savePlanForWeek } from "../services/plans.service";
import { getMe, updateMe } from "../services/users.service";
import MealPicker from "../components/MealPicker.vue";
import { getPlanById, getSelectedPlanId } from "../utils/planCatalog";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();

const loading = ref(false);
const error = ref("");
const success = ref("");
const recipes = ref([]);
const savedCustomPlans = ref([]);

const planName = ref("Planul meu CalenDiet");
const breakfastId = ref(null);
const lunchId = ref(null);
const dinnerId = ref(null);
const selectedDate = ref(todayISO());
const loadedPlanExists = ref(false);
const deliveryWindow = ref("12:00 - 14:00");
const deliveryWindowOptions = ["08:00 - 10:00", "10:00 - 12:00", "12:00 - 14:00", "14:00 - 16:00", "16:00 - 18:00", "18:00 - 20:00"];
const preferenceItems = [
  { title: "Toate", value: "__all__" },
  { title: "High protein", value: "high_protein" },
  { title: "Vegetarian", value: "vegetarian" },
  { title: "Low carb", value: "low_carb" },
  { title: "Weight loss", value: "weight_loss" },
];

const planNameRules = [(v) => String(v || "").trim().length >= 3 || "Numele planului trebuie să aibă minim 3 caractere"];
const dateRules = [(v) => !!v || "Alege data", (v) => !isPastDate(v) || "Data nu poate fi în trecut"];

const activePlan = computed(() => {
  const idFromQuery = typeof route.query.plan === "string" ? route.query.plan : null;
  return getPlanById(idFromQuery || getSelectedPlanId());
});

function makeDefaultFilters() { return { query: "", preference: "__all__", maxCalories: 1200, maxPrice: 120 }; }
const breakfastFilters = ref(makeDefaultFilters());
const lunchFilters = ref(makeDefaultFilters());
const dinnerFilters = ref(makeDefaultFilters());

const filterSections = computed(() => [
  { key: "breakfast", short: "mic dejun", title: "Mic dejun", icon: "mdi-weather-sunset-up", filters: breakfastFilters.value },
  { key: "lunch", short: "prânz", title: "Prânz", icon: "mdi-food-turkey", filters: lunchFilters.value },
  { key: "dinner", short: "cină", title: "Cină", icon: "mdi-weather-night", filters: dinnerFilters.value },
]);

function resetMeal(which) {
  if (which === "breakfast") breakfastFilters.value = makeDefaultFilters();
  if (which === "lunch") lunchFilters.value = makeDefaultFilters();
  if (which === "dinner") dinnerFilters.value = makeDefaultFilters();
}
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function planPreference(planId) {
  if (planId === "high-protein") return "high_protein";
  if (planId === "vegetarian") return "vegetarian";
  if (planId === "low-carb") return "low_carb";
  if (planId === "weight-loss") return "weight_loss";
  return "__all__";
}

function parsePrefillIds() {
  const raw = route.query.meals;
  if (Array.isArray(raw)) return raw.flatMap((entry) => String(entry).split(",")).map((id) => id.trim()).filter(Boolean);
  return String(raw || "").split(",").map((id) => id.trim()).filter(Boolean);
}

function parsePrefillExamples() {
  const raw = route.query.examples;
  if (Array.isArray(raw)) return raw.flatMap((entry) => String(entry).split("|"));
  return String(raw || "").split("|").map((item) => item.trim()).filter(Boolean);
}

function mealMatchesName(meal, wantedNames) {
  const mealName = normalizeText(meal?.name);
  return wantedNames.some((name) => {
    const normalized = normalizeText(name);
    return normalized && (mealName.includes(normalized) || normalized.includes(mealName));
  });
}

function chooseMealForType(type, preferredMeals, preference, usedIds) {
  const typeMeals = recipes.value.filter((meal) => (meal.mealTypes || []).includes(type));
  const direct = preferredMeals.find((meal) => !usedIds.has(meal.id) && (meal.mealTypes || []).includes(type));
  if (direct) return direct;

  const byPreference = typeMeals.find((meal) => !usedIds.has(meal.id) && matchesPreference(meal, preference));
  if (byPreference) return byPreference;

  return typeMeals.find((meal) => !usedIds.has(meal.id)) || null;
}

function prefillFromPresetPlan() {
  if (route.query.prefill !== "1" || !recipes.value.length) return;

  const planId = typeof route.query.plan === "string" ? route.query.plan : activePlan.value?.id;
  const preference = planPreference(planId);
  const ids = parsePrefillIds();
  const exampleNames = parsePrefillExamples();
  const byIds = ids.map((id) => findById(id)).filter(Boolean);
  const byExamples = recipes.value.filter((meal) => mealMatchesName(meal, exampleNames));
  const preferredMeals = [...byIds, ...byExamples].filter((meal, index, arr) => meal?.id && arr.findIndex((item) => item.id === meal.id) === index);
  const usedIds = new Set();

  const breakfast = chooseMealForType("breakfast", preferredMeals, preference, usedIds);
  if (breakfast) { breakfastId.value = breakfast.id; usedIds.add(breakfast.id); }

  const lunch = chooseMealForType("lunch", preferredMeals, preference, usedIds);
  if (lunch) { lunchId.value = lunch.id; usedIds.add(lunch.id); }

  const dinner = chooseMealForType("dinner", preferredMeals, preference, usedIds);
  if (dinner) { dinnerId.value = dinner.id; usedIds.add(dinner.id); }

  const sourceName = typeof route.query.sourceName === "string" ? route.query.sourceName : activePlan.value?.name;
  if (sourceName) planName.value = `${sourceName} personalizat`;
  success.value = sourceName
    ? `Am încărcat mesele recomandate pentru „${sourceName}”. Poți schimba orice masă înainte de salvare.`
    : "Am încărcat o propunere de plan. Poți schimba mesele înainte de salvare.";
}
function toNum(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }
function mealPrice(meal) { return Number(meal?.price ?? meal?.priceRon ?? meal?.priceLei ?? 0); }
function textBag(meal) {
  return [meal?.name, meal?.description, meal?.category, ...(Array.isArray(meal?.ingredients) ? meal.ingredients : []), ...(Array.isArray(meal?.tags) ? meal.tags : [])].join(" ").toLowerCase();
}
function matchesPreference(meal, preference) {
  if (!preference || preference === "__all__") return true;
  const bag = textBag(meal);
  const protein = toNum(meal?.protein, 0);
  const carbs = toNum(meal?.carbs, 0);
  const calories = toNum(meal?.calories, 0);
  if (preference === "high_protein") return protein >= 30 || bag.includes("protein");
  if (preference === "vegetarian") return bag.includes("vegetarian") || bag.includes("vegan") || bag.includes("tofu") || bag.includes("năut") || bag.includes("naut");
  if (preference === "low_carb") return carbs <= 35 || bag.includes("low carb");
  if (preference === "weight_loss") return calories <= 600 || bag.includes("weight loss") || bag.includes("slăbit") || bag.includes("slabit");
  return true;
}
function applyFilters(items, raw) {
  const f = raw || makeDefaultFilters();
  let list = [...items];
  const q = String(f.query || "").toLowerCase().trim();
  if (q) list = list.filter((r) => textBag(r).includes(q));
  return list.filter((r) => {
    const caloriesOk = toNum(r.calories, 0) <= toNum(f.maxCalories, 1200);
    const priceOk = mealPrice(r) <= toNum(f.maxPrice, 120);
    return caloriesOk && priceOk && matchesPreference(r, f.preference);
  });
}
const breakfastItems = computed(() => applyFilters(recipes.value.filter((r) => (r.mealTypes || []).includes("breakfast")), breakfastFilters.value));
const lunchItems = computed(() => applyFilters(recipes.value.filter((r) => (r.mealTypes || []).includes("lunch")), lunchFilters.value));
const dinnerItems = computed(() => applyFilters(recipes.value.filter((r) => (r.mealTypes || []).includes("dinner")), dinnerFilters.value));
function findById(id) { return recipes.value.find((r) => r.id === id) || null; }
const selectedBreakfast = computed(() => findById(breakfastId.value));
const selectedLunch = computed(() => findById(lunchId.value));
const selectedDinner = computed(() => findById(dinnerId.value));
const selectedMeals = computed(() => [selectedBreakfast.value, selectedLunch.value, selectedDinner.value].filter(Boolean));
const customPlanPrice = computed(() => selectedMeals.value.reduce((sum, meal) => sum + Number(meal?.price || meal?.priceRon || meal?.priceLei || 0), 0));
const totals = computed(() => {
  const sum = (k) => selectedMeals.value.reduce((acc, meal) => acc + Number(meal?.[k] || 0), 0);
  return { calories: sum("calories"), protein: sum("protein"), carbs: sum("carbs"), fiber: sum("fiber") };
});
const canSave = computed(() => String(planName.value || "").trim().length >= 3 && !!(breakfastId.value && lunchId.value && dinnerId.value) && !!selectedDate.value && !isPastDate(selectedDate.value));
const nutritionGuidance = computed(() => {
  if (!selectedMeals.value.length) return { type: "info", message: "Alege cele trei mese pentru a vedea sumarul nutrițional." };
  if (!canSave.value && selectedMeals.value.length === 3) return { type: "warning", message: "Verifică numele planului și data de livrare înainte de salvare." };
  const totalCalories = totals.value.calories;
  const totalProtein = totals.value.protein;
  const plan = activePlan.value;
  if (totalCalories < 1200) return { type: "warning", message: "Planul are sub 1200 kcal. Poate fi prea redus pentru o zi completă." };
  if (totalCalories > 3200) return { type: "warning", message: "Planul depășește 3200 kcal. Verifică dacă se potrivește obiectivului tău." };
  if (plan?.id === "high-protein" && totalProtein < 100) return { type: "warning", message: "Pentru un plan high protein, aportul de proteine pare cam mic." };
  if (plan && Math.abs(totalCalories - plan.estimatedCalories) <= 250) return { type: "success", message: `Planul este apropiat de estimarea ${plan.name}: ${totalCalories} kcal.` };
  return { type: "info", message: "Planul poate fi salvat în profil și adăugat în coș." };
});

function todayISO() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function isPastDate(value) { if (!value) return false; return value < todayISO(); }
function formatPrice(value) { return `${Number(value || 0).toFixed(2)} lei`; }

async function loadProfileCustomPlans() {
  try {
    const me = await getMe();
    savedCustomPlans.value = Array.isArray(me?.profile?.customPlans) ? me.profile.customPlans : [];
  } catch { savedCustomPlans.value = []; }
}
function makeCustomPlanRecord() {
  const meals = selectedMeals.value;
  return {
    id: `custom_${Date.now()}`,
    name: String(planName.value || "Plan personalizat").trim(),
    plannedDate: selectedDate.value,
    deliveryWindow: deliveryWindow.value,
    mealIds: { breakfast: breakfastId.value, lunch: lunchId.value, dinner: dinnerId.value },
    meals: meals.map((meal) => ({ id: meal.id, name: meal.name, price: Number(meal.price || 0), calories: Number(meal.calories || 0), protein: Number(meal.protein || 0), imageUrl: meal.imageUrl || "" })),
    totalCalories: totals.value.calories,
    totalProtein: totals.value.protein,
    totalCarbs: totals.value.carbs,
    totalFiber: totals.value.fiber,
    price: customPlanPrice.value,
    imageUrl: meals[0]?.imageUrl || "",
    updatedAt: new Date().toISOString(),
  };
}
async function saveCustomPlanToProfile() {
  const me = await getMe();
  const profile = me?.profile || {};
  const current = Array.isArray(profile.customPlans) ? profile.customPlans : [];
  const record = makeCustomPlanRecord();
  const next = [record, ...current.filter((item) => item.name !== record.name)].slice(0, 20);
  await updateMe({ profile: { ...profile, customPlans: next } });
  savedCustomPlans.value = next;
  return record;
}
async function loadPlanForSelectedDate() {
  if (!auth.user?.uid) return;
  try {
    const plan = await getPlanForDate({ ownerId: auth.user.uid, date: selectedDate.value });
    if (!plan) { loadedPlanExists.value = false; return; }
    loadedPlanExists.value = true;
    breakfastId.value = plan.breakfastRecipeId || null;
    lunchId.value = plan.lunchRecipeId || null;
    dinnerId.value = plan.dinnerRecipeId || null;
    if (plan.name) planName.value = plan.name;
  } catch (e) { error.value = e?.message || "Eroare la încărcarea planului."; }
}
async function save() {
  error.value = ""; success.value = "";
  if (!canSave.value) { error.value = "Completează numele planului, data și toate cele trei mese."; return null; }
  try {
    await savePlanForDate({ ownerId: auth.user.uid, date: selectedDate.value, name: planName.value, breakfastRecipeId: breakfastId.value, lunchRecipeId: lunchId.value, dinnerRecipeId: dinnerId.value });
    const record = await saveCustomPlanToProfile();
    loadedPlanExists.value = true;
    success.value = "Planul a fost salvat în profil.";
    return record;
  } catch (e) { error.value = e?.message || "Eroare la salvarea planului."; return null; }
}
async function saveWeek() {
  error.value = ""; success.value = "";
  if (!canSave.value) { error.value = "Completează numele planului, data și toate cele trei mese."; return; }
  try {
    await savePlanForWeek({ ownerId: auth.user.uid, startDate: selectedDate.value, breakfastRecipeId: breakfastId.value, lunchRecipeId: lunchId.value, dinnerRecipeId: dinnerId.value });
    await saveCustomPlanToProfile();
    loadedPlanExists.value = true;
    success.value = "Planul a fost aplicat pentru 7 zile și salvat în profil.";
  } catch (e) { error.value = e?.message || "Eroare la salvarea planului pe săptămână."; }
}
function addCustomPlanRecordToCart(record) {
  const plan = {
    id: record.id || `custom-plan-${record.plannedDate}`,
    name: record.name || `Plan personalizat (${record.plannedDate})`,
    goal: "custom",
    estimatedCalories: Number(record.totalCalories || 0),
    mealsPerDay: record.meals?.length || 3,
    imageUrl: record.imageUrl || record.meals?.[0]?.imageUrl || "",
    priceOptions: [{ days: 1, price: Number(record.price || 0) }],
  };
  cart.addPlan(plan, 1, 1, {
    deliveryStartDate: record.plannedDate || selectedDate.value,
    deliveryWindow: record.deliveryWindow || deliveryWindow.value,
    previewMeals: record.meals || [],
    meta: { isCustomPlan: true, savedCustomPlanId: record.id, plannedDate: record.plannedDate, source: "custom_plan_profile" },
  });
}
async function saveAndAddToCart() {
  const record = await save();
  if (!record) return;
  addCustomPlanRecordToCart(record);
  router.push({ name: "cart" });
}
function loadSavedCustomPlan(plan) {
  planName.value = plan.name || "Plan personalizat";
  selectedDate.value = plan.plannedDate || todayISO();
  deliveryWindow.value = plan.deliveryWindow || "12:00 - 14:00";
  breakfastId.value = plan.mealIds?.breakfast || plan.meals?.[0]?.id || null;
  lunchId.value = plan.mealIds?.lunch || plan.meals?.[1]?.id || null;
  dinnerId.value = plan.mealIds?.dinner || plan.meals?.[2]?.id || null;
  success.value = `Planul „${plan.name}” a fost încărcat.`;
}
function addSavedPlanToCart(plan) { addCustomPlanRecordToCart(plan); router.push({ name: "cart" }); }

watch(selectedDate, async () => { await loadPlanForSelectedDate(); });

onMounted(async () => {
  loading.value = true; error.value = "";
  try {
    recipes.value = await listRecipes("createdAt", "desc");
    await loadProfileCustomPlans();
    await loadPlanForSelectedDate();
    prefillFromPresetPlan();
  } catch (e) { error.value = e?.message || "Eroare la încărcarea meselor."; }
  finally { loading.value = false; }
});
</script>

<style scoped>
.custom-plan-page { width: 100%; }
.custom-plan-hero { padding: clamp(24px, 4vw, 48px); border-radius: 34px; border: 1px solid rgba(255,255,255,.08); background: radial-gradient(circle at 16% 14%, rgba(255,184,77,.16), transparent 28rem), radial-gradient(circle at 86% 20%, rgba(44,137,255,.14), transparent 28rem), rgba(255,255,255,.04); }
.custom-title { font-size: clamp(2rem, 5vw, 4.4rem); line-height: .96; font-weight: 950; letter-spacing: -.06em; }
.custom-subtitle { color: rgba(255,255,255,.68); font-size: 1.06rem; max-width: 820px; }
.custom-plan-preview, .sidebar-card, .summary-card { background: rgba(255,255,255,.047) !important; border: 1px solid rgba(255,255,255,.08); }
.preview-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.preview-grid > div { padding: 10px; border-radius: 14px; background: rgba(255,255,255,.055); text-align: center; }
.preview-grid strong, .preview-grid span { display:block; }
.preview-grid span { color: rgba(255,255,255,.58); font-size:.72rem; }
.builder-layout { display: grid; grid-template-columns: 360px minmax(0, 1fr); gap: 24px; align-items: start; }
.sidebar-sticky { position: sticky; top: 104px; max-height: none; overflow: visible; }
.builder-main { max-height: none; overflow: visible; padding-right: 0; }
.summary-card { margin-top: 22px; }
.custom-plan-table { max-width: 760px; margin: 0 auto; border-radius: 14px; overflow: hidden; }
.filter-card-friendly :deep(.v-card-title) { font-size: 1.08rem; }
.filter-card-friendly :deep(.v-card-subtitle) { line-height: 1.4; opacity: .78; }
.friendly-panels { border-radius: 18px; overflow: hidden; }
.friendly-panel { background: rgba(255,255,255,.035) !important; border: 1px solid rgba(255,255,255,.065); }
.friendly-panel + .friendly-panel { margin-top: 10px; }
.meal-filter-group { padding-top: 4px; }
:deep(.friendly-field .v-field) { min-height: 50px; border-radius: 14px; }
.friendly-slider-box { padding: 12px 14px 6px; border-radius: 16px; background: rgba(255,255,255,.035); border: 1px solid rgba(255,255,255,.07); }
.slider-label-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: rgba(255,255,255,.68); font-size: .92rem; }
.slider-label-row strong { color: rgba(255,255,255,.92); font-size: .95rem; }
@media (max-width: 1160px) { .builder-layout { grid-template-columns: 1fr; } .sidebar-sticky { position: static; } }
</style>
