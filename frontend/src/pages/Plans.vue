<template>
  <div class="plans-page">
    <section class="plans-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3">
            <v-icon icon="mdi-calendar-heart" size="18" /> Planuri prestabilite
          </div>
          <h1 class="plans-title mb-3">Alege un plan alimentar și adaptează-l după programul tău.</h1>
          <p class="plans-subtitle mb-6">
            Planurile prestabilite sunt puncte de plecare: au obiectiv, număr de mese, preț pe durată și exemple de meniuri. După ce alegi un plan, îl poți comanda direct sau îl poți personaliza cu mesele din catalog.
          </p>

          <div class="d-flex flex-wrap ga-3">
            <v-btn color="primary" variant="flat" size="large" :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline">
              Fă quiz-ul
            </v-btn>
            <v-btn color="primary" variant="tonal" size="large" :to="{ name: 'plan' }" prepend-icon="mdi-calendar-edit">
              Plan personalizat
            </v-btn>
            <v-btn variant="text" size="large" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">
              Vezi meniul
            </v-btn>
          </div>
        </v-col>

        <v-col cols="12" lg="5">
          <v-card rounded="xl" class="concept-panel" elevation="10">
            <v-card-text>
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar color="primary" variant="tonal" size="48">
                  <v-icon icon="mdi-map-check-outline" />
                </v-avatar>
                <div>
                  <div class="text-caption text-medium-emphasis">Cum alegi mai repede</div>
                  <div class="text-h6 font-weight-bold">Quiz → plan → personalizare</div>
                </div>
              </div>

              <div class="concept-steps">
                <div><strong>1</strong><span>Pornești quiz-ul dacă nu știi ce ți se potrivește.</span></div>
                <div><strong>2</strong><span>Alegi planul prestabilit și durata: 1, 5 sau 7 zile.</span></div>
                <div><strong>3</strong><span>Îl personalizezi sau îl adaugi direct în coș.</span></div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <v-alert v-if="error" type="warning" variant="tonal" class="mb-4" rounded="lg">
      {{ error }} Folosesc temporar planurile fallback din frontend.
    </v-alert>

    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <div>
        <div class="text-h5 font-weight-bold">Planuri disponibile</div>
        <div class="text-medium-emphasis">
          Datele vin din Firestore. Intră în detalii, alege durata și adaugă planul în coș.
        </div>
      </div>
      <v-chip label variant="tonal">
        {{ presetPlans.length }} planuri active
      </v-chip>
    </div>

    <v-skeleton-loader v-if="loading" type="card, card, card" />

    <v-row v-else dense>
      <v-col v-for="plan in presetPlans" :key="plan.id" cols="12" md="6" xl="4">
        <v-card rounded="xl" elevation="10" class="plan-card h-100 d-flex flex-column" :class="{ 'selected-card': selectedPlanId === plan.id }">
          <div class="plan-image-wrap">
            <v-img :src="plan.imageUrl || fallback" height="210" cover />
            <div class="plan-image-gradient" />
            <v-chip class="plan-price-chip" color="primary" variant="flat" label>
              de la {{ formatPrice(plan.estimatedPricePerDay) }}/zi
            </v-chip>
          </div>

          <v-card-text class="flex-grow-1">
            <div class="d-flex align-start ga-3 mb-3">
              <v-avatar color="primary" variant="tonal" size="46">
                <v-icon :icon="plan.icon || 'mdi-calendar-heart'" />
              </v-avatar>
              <div>
                <div class="text-h6 font-weight-black">{{ plan.name }}</div>
                <div class="text-caption text-medium-emphasis">{{ plan.goal }}</div>
              </div>
            </div>

            <p class="text-body-2 text-medium-emphasis mb-4">
              {{ plan.description }}
            </p>

            <div class="plan-stats mb-4">
              <div><strong>{{ plan.estimatedCalories }}</strong><span>kcal/zi</span></div>
              <div><strong>{{ plan.mealsPerDay }}</strong><span>mese/zi</span></div>
              <div><strong>{{ normalizedList(plan.examples).length }}</strong><span>exemple</span></div>
            </div>

            <div class="text-caption text-medium-emphasis mb-1">Exemple de mese</div>
            <ul class="examples-list mb-4">
              <li v-for="example in normalizedList(plan.examples).slice(0, 4)" :key="example">
                {{ example }}
              </li>
            </ul>

            <div v-if="normalizedList(plan.benefits).length" class="d-flex flex-wrap ga-2 mb-4">
              <v-chip v-for="benefit in normalizedList(plan.benefits).slice(0, 4)" :key="benefit" size="x-small" label variant="tonal">
                {{ benefit }}
              </v-chip>
            </div>

            <v-select v-model="selectedDurations[plan.id]" :items="durationItems(plan)" label="Durată comandă" variant="outlined" density="comfortable" hide-details />
          </v-card-text>

          <v-card-actions class="px-4 pb-4 flex-wrap ga-2">
            <v-btn color="primary" variant="flat" @click="openPlanDetails(plan)" prepend-icon="mdi-eye-outline">
              Detalii plan
            </v-btn>
            <v-btn color="primary" variant="tonal" @click="addPlanToCart(plan)" prepend-icon="mdi-cart-plus">
              Adaugă
            </v-btn>
            <v-btn variant="text" @click="customizePlan(plan)">
              Personalizează
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col v-if="presetPlans.length === 0" cols="12">
        <v-card rounded="xl" variant="tonal" class="pa-8 text-center">
          <v-icon icon="mdi-calendar-remove-outline" size="56" class="mb-3" />
          <div class="text-h6 font-weight-bold mb-2">Nu există planuri în Firestore</div>
          <div class="text-medium-emphasis">
            Rulează seed-ul CalenDiet din backend pentru a popula colecția <strong>mealPlans</strong>.
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show" timeout="2500" :color="snackbar.color">
      {{ snackbar.message }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useCartStore } from "../stores/cart";
import { listMealPlans } from "../services/mealPlans.service";
import { getSelectedPlanId, presetPlans as fallbackPlans, saveSelectedPlanId } from "../utils/planCatalog";

const router = useRouter();
const cart = useCartStore();
const fallback = "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80";

const loading = ref(false);
const error = ref("");
const backendPlans = ref([]);
const selectedPlanId = ref(getSelectedPlanId());
const selectedDurations = reactive({});
const snackbar = reactive({ show: false, message: "", color: "success" });

const presetPlans = computed(() => backendPlans.value.length ? backendPlans.value : fallbackPlans);

function normalizedList(value) {
  return Array.isArray(value) ? value : [];
}

function getPriceForDuration(plan, days) {
  const option = Array.isArray(plan.priceOptions)
    ? plan.priceOptions.find((entry) => Number(entry.days) === Number(days))
    : null;
  if (option) return Number(option.price || 0);
  return Number(plan.estimatedPricePerDay || 0) * Number(days || 1);
}

function durationItems(plan) {
  if (Array.isArray(plan.priceOptions) && plan.priceOptions.length) {
    return plan.priceOptions.map((option) => ({
      title: `${option.label || `${option.days} zile`} · ${formatPrice(option.price)}`,
      value: Number(option.days),
    }));
  }

  return [1, 5, 7].map((days) => ({
    title: `${days} ${days === 1 ? "zi" : "zile"} · ${formatPrice(getPriceForDuration(plan, days))}`,
    value: days,
  }));
}

function ensureDuration(plan) {
  if (!selectedDurations[plan.id]) selectedDurations[plan.id] = durationItems(plan)[0]?.value || 1;
  return selectedDurations[plan.id];
}

function selectPlan(plan) {
  selectedPlanId.value = plan.id;
  saveSelectedPlanId(plan.id);
}

function customizationQuery(plan) {
  const recommendedIds = Array.isArray(plan?.recommendedMealIds) ? plan.recommendedMealIds.slice(0, 6) : [];
  const examples = normalizedList(plan?.examples).slice(0, 4);
  return {
    plan: plan.id,
    prefill: "1",
    ...(recommendedIds.length ? { meals: recommendedIds.join(",") } : {}),
    ...(examples.length ? { examples: examples.join("|") } : {}),
    ...(plan?.name ? { sourceName: plan.name } : {}),
  };
}

function customizePlan(plan) {
  selectPlan(plan);
  router.push({ name: "plan", query: customizationQuery(plan) });
}

function openPlanDetails(plan) {
  selectPlan(plan);
  router.push({ name: "planDetails", params: { id: plan.id } });
}

function addPlanToCart(plan) {
  const days = ensureDuration(plan);
  cart.addPlan(plan, days, 1);
  selectPlan(plan);
  snackbar.color = "success";
  snackbar.message = `Planul „${plan.name}” pentru ${days} ${days === 1 ? "zi" : "zile"} a fost adăugat în coș.`;
  snackbar.show = true;
}

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

async function loadPlans() {
  loading.value = true;
  error.value = "";
  try {
    backendPlans.value = await listMealPlans();
    backendPlans.value.forEach((plan) => ensureDuration(plan));
  } catch (e) {
    error.value = e?.message || "Nu am putut încărca planurile din backend.";
    fallbackPlans.forEach((plan) => ensureDuration(plan));
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  cart.loadFromStorage();
  await loadPlans();
});
</script>

<style scoped>
.plans-page { width: 100%; }
.plans-hero {
  padding: clamp(24px, 4vw, 48px);
  border-radius: 34px;
  background:
    radial-gradient(circle at 20% 18%, rgba(255, 184, 77, 0.16), transparent 26rem),
    radial-gradient(circle at 88% 16%, rgba(45, 137, 255, 0.14), transparent 28rem),
    linear-gradient(135deg, rgba(28, 23, 14, 0.92), rgba(10, 11, 12, 0.92));
  border: 1px solid rgba(255,255,255,.08);
}
.plans-title { max-width: 860px; font-size: clamp(2.05rem, 5vw, 4.4rem); line-height: .98; font-weight: 950; letter-spacing: -.055em; }
.plans-subtitle { max-width: 760px; color: rgba(255,255,255,.66); font-size: 1.06rem; }
.concept-panel, .plan-card { background: rgba(255,255,255,.047) !important; border: 1px solid rgba(255,255,255,.075); }
.concept-steps { display: grid; gap: 10px; }
.concept-steps > div { display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 16px; background: rgba(255,255,255,.045); }
.concept-steps strong { width: 32px; height: 32px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; background: rgba(var(--v-theme-primary), .16); color: rgb(var(--v-theme-primary)); }
.plan-card { overflow: hidden; transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
.plan-card:hover { transform: translateY(-4px); border-color: rgba(var(--v-theme-primary), .4); }
.selected-card { border-color: rgb(var(--v-theme-primary)); box-shadow: 0 0 0 1px rgba(var(--v-theme-primary), .22), 0 18px 60px rgba(0,0,0,.28); }
.plan-image-wrap { position: relative; }
.plan-image-gradient { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.02), rgba(0,0,0,.62)); }
.plan-price-chip { position: absolute; left: 12px; bottom: 12px; z-index: 2; font-weight: 850; }
.plan-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.plan-stats > div { padding: 10px 8px; border-radius: 14px; background: rgba(255,255,255,.055); text-align: center; }
.plan-stats strong, .plan-stats span { display: block; }
.plan-stats span { margin-top: 2px; font-size: .72rem; color: rgba(255,255,255,.58); }
.examples-list { padding-left: 20px; margin: 0; }
.examples-list li { margin-bottom: 4px; }
</style>
