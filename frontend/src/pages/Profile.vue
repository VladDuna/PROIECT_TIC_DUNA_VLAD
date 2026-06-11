<template>
  <div class="mx-auto profile-max">
    <div class="text-h4 font-weight-bold mb-2 text-center">Profil utilizator</div>
    <div class="text-medium-emphasis mb-6 text-center">
      Completează datele pentru BMI și recomandări personalizate.
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">
      {{ success }}
    </v-alert>


    <v-card v-if="activePlan || customPlans.length" rounded="xl" elevation="10" class="mb-5 profile-highlight-card">
      <div class="pa-4">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Planuri și recomandări</div>
            <div class="text-body-2 text-medium-emphasis">Planul selectat și planurile personalizate salvate în profil.</div>
          </div>
          <v-btn color="primary" variant="tonal" :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline">Refă quiz-ul</v-btn>
        </div>

        <v-alert v-if="activePlan" type="info" variant="tonal" rounded="lg" class="mb-3">
          <strong>{{ activePlan.name }}</strong> — {{ activePlan.estimatedCalories }} kcal/zi · {{ activePlan.mealsPerDay }} mese/zi.
          <span class="d-block mt-1">{{ activePlan.guidance || activePlan.description }}</span>
        </v-alert>

        <div v-if="customPlans.length" class="saved-plans-grid">
          <v-card v-for="plan in customPlans.slice(0, 3)" :key="plan.id" rounded="lg" variant="tonal" class="pa-3">
            <div class="font-weight-bold">{{ plan.name }}</div>
            <div class="text-caption text-medium-emphasis">{{ plan.totalCalories }} kcal · {{ formatMoney(plan.price) }}</div>
            <div class="text-body-2 mt-1">{{ (plan.meals || []).map((m) => m.name).join(', ') }}</div>
          </v-card>
        </div>
      </div>
    </v-card>

    <!-- DATE PERSONALE -->
    <v-card rounded="xl" elevation="8" class="mb-5">
      <div class="pa-4">
        <div class="text-subtitle-1 font-weight-bold mb-3">Date personale</div>

        <div class="grid">
          <v-text-field
            v-model.number="form.heightCm"
            label="Înălțime (cm)"
            type="number"
            variant="outlined"
            density="compact"
          />
          <v-text-field
            v-model.number="form.weightKg"
            label="Greutate (kg)"
            type="number"
            variant="outlined"
            density="compact"
          />
          <v-text-field
            v-model.number="form.age"
            label="Vârstă"
            type="number"
            variant="outlined"
            density="compact"
          />
          <v-select v-model="form.sex" :items="sexItems" label="Sex" variant="outlined" density="compact" />
          <v-select v-model="form.activityLevel" :items="activityItems" label="Nivel activitate" variant="outlined" density="compact" />
          <v-select v-model="form.goal" :items="goalItems" label="Obiectiv" variant="outlined" density="compact" />
        </div>

        <div class="d-flex flex-wrap ga-3 mt-2 align-center">
          <v-btn color="primary" variant="flat" @click="saveProfile" :disabled="!canCompute">
            Salvează profil
          </v-btn>

          <v-chip v-if="stats.bmi" label variant="tonal">
            BMI: {{ stats.bmi }} ({{ stats.bmiCategory }})
          </v-chip>
          <v-chip v-if="stats.targetCalories" label variant="tonal">
            Target: {{ stats.targetCalories }} kcal/zi
          </v-chip>
        </div>

        <div class="text-body-2 text-medium-emphasis mt-2">
          BMI = greutate(kg) / [înălțime(m)]²
          <div v-if="orders.length > visibleOrders.length" class="text-caption text-medium-emphasis text-center mt-2">
            Se afișează {{ visibleOrders.length }} din {{ orders.length }} comenzi. Pentru lista completă, deschide pagina Comenzile mele.
          </div>
        </div>
      </div>
    </v-card>

    <!-- PREFERINȚE ALIMENTARE -->
    <v-card rounded="xl" elevation="8" class="mb-5">
      <div class="pa-4">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Preferințe alimentare</div>
            <div class="text-body-2 text-medium-emphasis">
              Date orientative pentru recomandări, meniu și viitoare filtrări personalizate.
            </div>
          </div>
          <v-chip label variant="tonal">Profil nutrițional</v-chip>
        </div>

        <div class="grid">
          <v-select
            v-model="form.dietStyle"
            :items="dietStyleItems"
            label="Stil alimentar"
            variant="outlined"
            density="compact"
          />
          <v-select
            v-model="form.allergies"
            :items="allergyItems"
            label="Alergii / restricții"
            variant="outlined"
            density="compact"
            multiple
            chips
            closable-chips
          />
          <v-select
            v-model="form.preferredMealsPerDay"
            :items="preferredMealsItems"
            label="Mese preferate/zi"
            variant="outlined"
            density="compact"
          />
        </div>

        <v-textarea
          v-model="form.dislikedIngredients"
          label="Ingrediente de evitat"
          placeholder="ex. ciuperci, ceapă crudă, fructe de mare"
          variant="outlined"
          rows="2"
          counter="250"
        />

        <v-alert type="info" variant="tonal" density="comfortable" rounded="lg">
          Aceste date personalizează profilul alimentar și ajută la alegerea planurilor potrivite.
        </v-alert>
      </div>
    </v-card>

    <!-- RECOMANDĂRI -->
    <v-card rounded="xl" elevation="8" class="mb-5" v-if="stats.bmi">
      <div class="pa-4">
        <div class="text-subtitle-1 font-weight-bold mb-3">Recomandări</div>

        <v-alert v-if="recommendation" type="info" variant="tonal" class="mb-2">
          {{ recommendation }}
        </v-alert>

        <div class="text-body-2 text-medium-emphasis">
          BMR (metabolism bazal): <strong>{{ stats.bmr }}</strong> kcal/zi<br />
          TDEE (menținere, cu activitate): <strong>{{ stats.tdee }}</strong> kcal/zi
        </div>
      </div>
    </v-card>


    <!-- ADRESE LIVRARE -->
    <v-card rounded="xl" elevation="8" class="mb-5">
      <div class="pa-4">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Adrese de livrare</div>
            <div class="text-body-2 text-medium-emphasis">
              Adresa implicită este folosită automat în checkout.
            </div>
          </div>
          <v-btn color="primary" variant="tonal" :to="{ name: 'addresses' }" prepend-icon="mdi-map-marker-outline">
            Gestionează adrese
          </v-btn>
        </div>

        <v-alert v-if="defaultAddress" type="success" variant="tonal" class="mt-4" rounded="lg">
          <strong>{{ defaultAddress.label }}</strong> — {{ defaultAddress.city }}, {{ defaultAddress.street }}
        </v-alert>
        <v-alert v-else type="info" variant="tonal" class="mt-4" rounded="lg">
          Nu ai încă o adresă salvată. Adaugă una pentru a completa mai rapid checkout-ul.
        </v-alert>
      </div>
    </v-card>

    <!-- PLAN VIEW -->
    <v-card rounded="xl" elevation="10">
      <div class="pa-4">
        <div class="text-subtitle-1 font-weight-bold mb-3">Planul meu (pe o dată)</div>

        <div class="d-flex flex-wrap ga-3 align-center mb-3">
          <v-text-field
            v-model="planDate"
            type="date"
            label="Data"
            variant="outlined"
            density="compact"
            hide-details
            style="max-width: 220px"
          />
          <v-btn variant="tonal" @click="loadPlan">Încarcă planul</v-btn>
        </div>

        <div v-if="!planLoaded" class="text-medium-emphasis">
          Alege o dată și apasă „Încarcă planul”.
        </div>

        <div v-else>
          <div v-if="!planExists" class="text-medium-emphasis">
            Nu există plan salvat pentru această dată (încă).
          </div>

          <div v-else class="d-flex flex-column ga-3">
            <!-- Mic dejun -->
            <v-card variant="tonal" rounded="lg">
              <div class="pa-3">
                <div class="font-weight-bold mb-1">Mic dejun</div>
                <div v-if="mealDetails.breakfast">
                  <div>{{ mealDetails.breakfast.name }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    Calorii: <strong>{{ mealDetails.breakfast.calories ?? 0 }}</strong> |
                    Proteine: <strong>{{ mealDetails.breakfast.protein ?? 0 }}g</strong> |
                    Carbo: <strong>{{ mealDetails.breakfast.carbs ?? 0 }}g</strong> |
                    Fibre: <strong>{{ mealDetails.breakfast.fiber ?? 0 }}g</strong>
                  </div>
                </div>
                <div v-else class="text-medium-emphasis">—</div>
              </div>
            </v-card>

            <!-- Prânz -->
            <v-card variant="tonal" rounded="lg">
              <div class="pa-3">
                <div class="font-weight-bold mb-1">Prânz</div>
                <div v-if="mealDetails.lunch">
                  <div>{{ mealDetails.lunch.name }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    Calorii: <strong>{{ mealDetails.lunch.calories ?? 0 }}</strong> |
                    Proteine: <strong>{{ mealDetails.lunch.protein ?? 0 }}g</strong> |
                    Carbo: <strong>{{ mealDetails.lunch.carbs ?? 0 }}g</strong> |
                    Fibre: <strong>{{ mealDetails.lunch.fiber ?? 0 }}g</strong>
                  </div>
                </div>
                <div v-else class="text-medium-emphasis">—</div>
              </div>
            </v-card>

            <!-- Cină -->
            <v-card variant="tonal" rounded="lg">
              <div class="pa-3">
                <div class="font-weight-bold mb-1">Cină</div>
                <div v-if="mealDetails.dinner">
                  <div>{{ mealDetails.dinner.name }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    Calorii: <strong>{{ mealDetails.dinner.calories ?? 0 }}</strong> |
                    Proteine: <strong>{{ mealDetails.dinner.protein ?? 0 }}g</strong> |
                    Carbo: <strong>{{ mealDetails.dinner.carbs ?? 0 }}g</strong> |
                    Fibre: <strong>{{ mealDetails.dinner.fiber ?? 0 }}g</strong>
                  </div>
                </div>
                <div v-else class="text-medium-emphasis">—</div>
              </div>
            </v-card>

            <v-divider class="my-2" />

            <!-- totaluri -->
            <div class="d-flex flex-wrap ga-3">
              <v-chip label>Total: {{ planView.totalCalories }} kcal</v-chip>
              <v-chip label>P: {{ planView.totalProtein }}g</v-chip>
              <v-chip label>C: {{ planView.totalCarbs }}g</v-chip>
              <v-chip label>Fibre: {{ planView.totalFiber }}g</v-chip>
            </div>

            <v-alert v-if="planVsTargetMessage" type="info" variant="tonal" class="mt-3">
              {{ planVsTargetMessage }}
            </v-alert>
          </div>
        </div>
      </div>
    </v-card>

    <!-- COMENZI RECENTE -->
    <v-card rounded="xl" elevation="10" class="mt-5">
      <div class="pa-4">
        <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Comenzi recente</div>
            <div class="text-body-2 text-medium-emphasis">
              Istoricul recent al comenzilor, cu afișare controlată pentru a păstra pagina aerisită.
            </div>
          </div>

          <div class="d-flex flex-wrap align-center ga-2">
            <v-select
              v-model="ordersPageSize"
              :items="ordersPageSizeOptions"
              label="Afișare"
              density="compact"
              variant="outlined"
              hide-details
              style="width: 120px"
            />
            <v-btn variant="tonal" :to="{ name: 'orders' }">Vezi toate</v-btn>
            <v-btn variant="tonal" :loading="ordersLoading" @click="loadOrders">Reîncarcă</v-btn>
          </div>
        </div>

        <v-alert v-if="ordersError" type="error" variant="tonal" class="mb-3">
          {{ ordersError }}
        </v-alert>

        <div v-if="ordersLoading" class="text-medium-emphasis">
          Se încarcă comenzile...
        </div>

        <div v-else-if="orders.length === 0" class="text-medium-emphasis">
          Nu există comenzi încă. Adaugă mese în coș și finalizează checkout-ul pentru a vedea istoricul aici.
        </div>

        <div v-else class="orders-scroll d-flex flex-column ga-3">
          <v-card v-for="order in visibleOrders" :key="order.id" rounded="lg" variant="tonal">
            <div class="pa-3">
              <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-2">
                <div>
                  <div class="font-weight-bold">Comandă #{{ shortOrderId(order.id) }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    Plasată: {{ formatOrderDate(order.createdAt) }} · Livrare: {{ order.deliveryDate || "—" }}
                  </div>
                </div>

                <div class="d-flex flex-wrap ga-2">
                  <v-chip label size="small" color="primary" variant="tonal">{{ order.status || "PENDING" }}</v-chip>
                  <v-chip label size="small">{{ formatMoney(order.total) }}</v-chip>
                </div>
              </div>

              <div class="text-body-2">
                {{ formatOrderItems(order.items) }}
              </div>
            </div>
          </v-card>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { getUserDoc, upsertUserProfile } from "../services/users.service";
import { getPlanForDate } from "../services/plans.service";
import { getRecipe } from "../services/recipes.service";
import { listMyOrders } from "../services/orders.service";
import { listMealPlans } from "../services/mealPlans.service";
import { getPlanById, getSelectedPlanId } from "../utils/planCatalog";

const auth = useAuthStore();

const error = ref("");
const success = ref("");

const sexItems = [
  { title: "Masculin", value: "male" },
  { title: "Feminin", value: "female" },
];

const activityItems = [
  { title: "Sedentar", value: "sedentary" },
  { title: "Ușor activ", value: "light" },
  { title: "Moderat", value: "moderate" },
  { title: "Activ", value: "active" },
  { title: "Foarte activ", value: "very_active" },
];

const goalItems = [
  { title: "Slăbire", value: "lose" },
  { title: "Menținere", value: "maintain" },
  { title: "Creștere în greutate", value: "gain" },
];

const dietStyleItems = [
  { title: "Normal / fără restricții", value: "normal" },
  { title: "Vegetarian", value: "vegetarian" },
  { title: "High protein", value: "high_protein" },
  { title: "Low carb", value: "low_carb" },
  { title: "Balanced", value: "balanced" },
];

const allergyItems = [
  "gluten",
  "lactoză",
  "ouă",
  "arahide",
  "nuci",
  "pește",
  "fructe de mare",
  "soia",
  "țelină",
  "muștar",
];

const preferredMealsItems = [
  { title: "2 mese/zi", value: 2 },
  { title: "3 mese/zi", value: 3 },
  { title: "4 mese/zi", value: 4 },
];

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const form = ref({
  heightCm: null,
  weightKg: null,
  age: null,
  sex: "male",
  activityLevel: "moderate",
  goal: "maintain",
  dietStyle: "normal",
  allergies: [],
  preferredMealsPerDay: 3,
  dislikedIngredients: "",
});

const canCompute = computed(() => {
  return (
    Number(form.value.heightCm) > 0 &&
    Number(form.value.weightKg) > 0 &&
    Number(form.value.age) > 0 &&
    !!form.value.sex &&
    !!form.value.activityLevel &&
    !!form.value.goal
  );
});

function round(n) {
  return Math.round(n);
}

function activityMultiplier(level) {
  switch (level) {
    case "sedentary": return 1.2;
    case "light": return 1.375;
    case "moderate": return 1.55;
    case "active": return 1.725;
    case "very_active": return 1.9;
    default: return 1.55;
  }
}

function bmiCategory(bmi) {
  if (bmi < 18.5) return "Subponderal";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Supraponderal";
  return "Obezitate";
}

/** CALCUL BMI/BMR/TDEE/TARGET */
const computedValues = computed(() => {
  if (!canCompute.value) return { bmi: null };

  const hM = Number(form.value.heightCm) / 100;
  const w = Number(form.value.weightKg);
  const age = Number(form.value.age);

  const bmi = w / (hM * hM);

  // Mifflin-St Jeor
  const bmr =
    form.value.sex === "male"
      ? 10 * w + 6.25 * Number(form.value.heightCm) - 5 * age + 5
      : 10 * w + 6.25 * Number(form.value.heightCm) - 5 * age - 161;

  const tdee = bmr * activityMultiplier(form.value.activityLevel);

  let target = tdee;
  if (form.value.goal === "lose") target = tdee - 400;
  if (form.value.goal === "gain") target = tdee + 300;

  return {
    bmi: Number(bmi.toFixed(1)),
    bmiCategory: bmiCategory(bmi),
    bmr: round(bmr),
    tdee: round(tdee),
    targetCalories: round(target),
  };
});

/** IMPORTANT: NU folosi numele "computed" ca variabilă */
const stats = computed(() => computedValues.value);

const recommendation = computed(() => {
  if (!stats.value?.bmi) return "";

  const bmi = stats.value.bmi;
  const goal = form.value.goal;

  if (bmi >= 25 && goal !== "lose") {
    return "Pentru BMI peste 25, de obicei obiectivul „Slăbire” este mai potrivit. Poți ajusta obiectivul pentru recomandări mai relevante.";
  }
  if (bmi < 18.5 && goal === "lose") {
    return "Pentru BMI sub 18.5, obiectivul „Slăbire” nu este recomandat. Ia în considerare „Menținere” sau „Creștere în greutate”.";
  }
  return "Profilul este coerent cu obiectivul selectat. Urmărește consistența planului zilnic față de targetul caloric.";
});

async function saveProfile() {
  error.value = "";
  success.value = "";

  try {
    const payload = {
      ...form.value,
      ...stats.value,
    };

    await upsertUserProfile(auth.user.uid, payload);
    success.value = "Profil salvat cu succes.";
  } catch (e) {
    error.value = e?.message || "Eroare la salvarea profilului.";
  }
}

/** PLAN VIEW */
const planDate = ref(todayISO());
const planLoaded = ref(false);
const planExists = ref(false);

const mealDetails = ref({
  breakfast: null,
  lunch: null,
  dinner: null,
});

const planView = ref({
  totalCalories: 0,
  totalProtein: 0,
  totalCarbs: 0,
  totalFiber: 0,
});

const orders = ref([]);
const ordersPageSize = ref(5);
const ordersPageSizeOptions = [5, 10, 20, 50, 100];
const savedAddresses = ref([]);
const defaultAddressId = ref(null);
const mealPlans = ref([]);
const customPlans = ref([]);
const activePlan = computed(() => getPlanById(getSelectedPlanId(), mealPlans.value));
const ordersLoading = ref(false);
const ordersError = ref("");

function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function shortOrderId(id) {
  if (!id) return "—";
  return String(id).slice(0, 8);
}

function formatOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) return "Fără produse.";
  return items.map((item) => `${item.quantity || 1} x ${item.name || "Masă"}`).join(", ");
}

function formatOrderDate(value) {
  if (!value) return "—";

  if (value._seconds) {
    return new Date(value._seconds * 1000).toLocaleString("ro-RO");
  }

  if (value.seconds) {
    return new Date(value.seconds * 1000).toLocaleString("ro-RO");
  }

  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ro-RO");
  }

  return "—";
}

async function loadOrders() {
  ordersLoading.value = true;
  ordersError.value = "";

  try {
    const data = await listMyOrders();
    orders.value = Array.isArray(data) ? data : [];
  } catch (e) {
    ordersError.value = e?.message || "Nu s-au putut încărca comenzile.";
    orders.value = [];
  } finally {
    ordersLoading.value = false;
  }
}

const visibleOrders = computed(() => orders.value.slice(0, Number(ordersPageSize.value || 5)));

const defaultAddress = computed(() => {
  if (!savedAddresses.value.length) return null;
  return (
    savedAddresses.value.find((address) => address.id === defaultAddressId.value) ||
    savedAddresses.value.find((address) => address.isDefault) ||
    savedAddresses.value[0]
  );
});

const planVsTargetMessage = computed(() => {
  if (!planLoaded.value || !planExists.value) return "";

  const bmi = stats.value?.bmi;
  const cat = stats.value?.bmiCategory || "";
  const target = stats.value?.targetCalories;
  const total = planView.value.totalCalories;

  if (!bmi || !target) {
    return "Completează profilul pentru a compara planul cu targetul caloric.";
  }

  const diff = total - target; // + peste target, - sub target
  const abs = Math.abs(diff);

  // toleranță ±100 kcal
  if (abs <= 100) {
    return `Ești foarte aproape de target. (BMI: ${bmi} – ${cat})`;
  }

  if (diff > 0) {
    if (bmi >= 25) {
      return `Planul este cu ~${abs} kcal peste target. Având BMI ${bmi} (${cat}), ar fi mai bine să reduci caloriile puțin.`;
    }
    return `Planul este cu ~${abs} kcal peste target. Dacă obiectivul nu este creștere, poți reduce caloriile.`;
  }

  // sub target
  if (bmi < 18.5) {
    return `Planul este cu ~${abs} kcal sub target. Având BMI ${bmi} (${cat}), ar fi indicat să mănânci mai mult.`;
  }
  return `Planul este cu ~${abs} kcal sub target. Dacă ai energie scăzută/foame, poți crește porțiile.`;
});

async function loadPlan() {
  error.value = "";
  planLoaded.value = false;
  planExists.value = false;

  try {
    const plan = await getPlanForDate({ ownerId: auth.user.uid, date: planDate.value });

    // Nu există plan -> afișare clean, fără eroare
    if (!plan) {
      mealDetails.value = { breakfast: null, lunch: null, dinner: null };
      planView.value = { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFiber: 0 };
      planLoaded.value = true;
      planExists.value = false;
      return;
    }

    const [b, l, d] = await Promise.all([
      plan.breakfastRecipeId ? getRecipe(plan.breakfastRecipeId) : null,
      plan.lunchRecipeId ? getRecipe(plan.lunchRecipeId) : null,
      plan.dinnerRecipeId ? getRecipe(plan.dinnerRecipeId) : null,
    ]);

    mealDetails.value = { breakfast: b, lunch: l, dinner: d };

    const sum = (k) => (b?.[k] ?? 0) + (l?.[k] ?? 0) + (d?.[k] ?? 0);

    planView.value = {
      totalCalories: sum("calories"),
      totalProtein: sum("protein"),
      totalCarbs: sum("carbs"),
      totalFiber: sum("fiber"),
    };

    planLoaded.value = true;
    planExists.value = true;
  } catch (e) {
    error.value = e?.message || "Eroare la încărcarea planului.";
    planLoaded.value = true;
    planExists.value = false;
  }
}

onMounted(async () => {
  error.value = "";
  try {
    const u = await getUserDoc(auth.user.uid);
    const p = u?.profile;
    savedAddresses.value = Array.isArray(u?.addresses) ? u.addresses : [];
    defaultAddressId.value = u?.defaultAddressId || null;
    customPlans.value = Array.isArray(u?.profile?.customPlans) ? u.profile.customPlans : [];
    try { mealPlans.value = await listMealPlans(); } catch { mealPlans.value = []; }

    if (p) {
      form.value = {
        heightCm: p.heightCm ?? null,
        weightKg: p.weightKg ?? null,
        age: p.age ?? null,
        sex: p.sex ?? "male",
        activityLevel: p.activityLevel ?? "moderate",
        goal: p.goal ?? "maintain",
        dietStyle: p.dietStyle ?? "normal",
        allergies: Array.isArray(p.allergies) ? p.allergies : [],
        preferredMealsPerDay: p.preferredMealsPerDay ?? 3,
        dislikedIngredients: p.dislikedIngredients ?? "",
      };
    }

    await loadPlan();
    await loadOrders();
  } catch {
    // nu blocăm pagina dacă nu există profile încă
  }
});
</script>

<style scoped>
.profile-max { max-width: 1180px; }
.orders-scroll { max-height: 560px; overflow-y: auto; padding-right: 4px; }
.profile-highlight-card { background: rgba(255,255,255,.047) !important; border: 1px solid rgba(255,255,255,.08); }
.saved-plans-grid { display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.grid{
  display: grid;
  grid-template-columns: repeat(3, minmax(220px, 1fr));
  gap: 12px;
}
@media (max-width: 900px){
  .grid{ grid-template-columns: 1fr; }
  .saved-plans-grid{ grid-template-columns: 1fr; }
  .orders-scroll { max-height: none; overflow: visible; }
}
</style>
