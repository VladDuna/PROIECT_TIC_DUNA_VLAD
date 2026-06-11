<template>
  <div class="quiz-page">
    <section class="quiz-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3">
            <v-icon icon="mdi-lightbulb-on-outline" size="18" /> Quiz recomandare
          </div>
          <h1 class="quiz-title mb-3">Răspunde pe pași și primești planuri potrivite pentru ritmul tău.</h1>
          <p class="quiz-subtitle mb-5">
            Quiz-ul urmărește obiectivul, stilul alimentar, programul zilnic, preferințele și bugetul. La final primești una sau mai multe recomandări pe care le poți personaliza sau comanda direct.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip label variant="tonal">{{ visibleSteps.length }} pași dinamici</v-chip>
            <v-chip label color="primary" variant="tonal">recomandări multiple</v-chip>
            <v-chip label variant="tonal">personalizare după quiz</v-chip>
          </div>
        </v-col>
        <v-col cols="12" lg="5">
          <v-card class="quiz-preview-card" rounded="xl" elevation="12">
            <v-card-text>
              <div class="d-flex align-center ga-3 mb-4">
                <v-avatar color="primary" variant="tonal" size="54"><v-icon icon="mdi-tune-variant" /></v-avatar>
                <div>
                  <div class="text-caption text-medium-emphasis">Selecția curentă</div>
                  <div class="text-h6 font-weight-black">{{ currentSummary }}</div>
                </div>
              </div>
              <v-progress-linear :model-value="progress" color="primary" height="10" rounded class="mb-3" />
              <div class="text-body-2 text-medium-emphasis">
                Poți reveni la orice pas. Dacă alegi vegetarian, low carb sau high protein, recomandarea se schimbă imediat la final.
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <v-alert v-if="error" type="warning" variant="tonal" rounded="lg" class="mb-4">
      {{ error }} Folosesc lista locală de planuri până când backend-ul răspunde.
    </v-alert>

    <v-row align="start">
      <v-col cols="12" lg="4">
        <v-card class="step-sidebar" rounded="xl" elevation="10">
          <v-card-title class="font-weight-black">Pașii quiz-ului</v-card-title>
          <v-card-text class="d-flex flex-column ga-2">
            <button
              v-for="(step, index) in visibleSteps"
              :key="step.key"
              type="button"
              class="step-link"
              :class="{ 'step-link--active': index === stepIndex, 'step-link--done': hasAnswer(step.key) }"
              @click="stepIndex = index"
            >
              <span>{{ index + 1 }}</span>
              <div>
                <strong>{{ step.short }}</strong>
                <small>{{ hasAnswer(step.key) ? formatAnswer(step.key) : 'necompletat' }}</small>
              </div>
            </button>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="8">
        <v-card v-if="!showResults" class="question-card" rounded="xl" elevation="12">
          <v-card-text>
            <div class="d-flex justify-space-between align-center ga-3 mb-4 flex-wrap">
              <div>
                <div class="text-overline text-primary">Pasul {{ stepIndex + 1 }} din {{ visibleSteps.length }}</div>
                <h2 class="question-title">{{ currentStep.title }}</h2>
                <p class="text-medium-emphasis mb-0">{{ currentStep.description }}</p>
              </div>
              <v-avatar color="primary" variant="tonal" size="64"><v-icon :icon="currentStep.icon" /></v-avatar>
            </div>

            <div class="quiz-options-grid">
              <button
                v-for="option in currentStep.options"
                :key="option.value"
                type="button"
                class="quiz-option-card"
                :class="{ 'quiz-option-card--active': answers[currentStep.key] === option.value }"
                @click="choose(currentStep.key, option.value)"
              >
                <v-icon :icon="option.icon" />
                <strong>{{ option.title }}</strong>
                <span>{{ option.text }}</span>
              </button>
            </div>

            <div class="d-flex flex-wrap ga-3 mt-6">
              <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :disabled="stepIndex === 0" @click="prevStep">
                Înapoi
              </v-btn>
              <v-btn variant="text" @click="resetQuiz">Resetează</v-btn>
              <v-spacer />
              <v-btn
                v-if="stepIndex < visibleSteps.length - 1"
                color="primary"
                variant="flat"
                append-icon="mdi-arrow-right"
                :disabled="!hasAnswer(currentStep.key)"
                @click="nextStep"
              >
                Continuă
              </v-btn>
              <v-btn
                v-else
                color="primary"
                variant="flat"
                prepend-icon="mdi-check-circle-outline"
                :disabled="!isComplete"
                @click="finishQuiz"
              >
                Vezi recomandările
              </v-btn>
            </div>
          </v-card-text>
        </v-card>

        <div v-else>
          <v-card class="results-card mb-5" rounded="xl" elevation="12">
            <v-card-text>
              <div class="page-kicker mb-3"><v-icon icon="mdi-star-four-points-outline" size="18" /> Rezultatul tău</div>
              <h2 class="question-title mb-2">{{ recommendedPlans.length }} recomandări potrivite</h2>
              <p class="text-medium-emphasis mb-4">{{ resultExplanation }}</p>
              <div class="d-flex flex-wrap ga-2">
                <v-chip label variant="tonal">{{ formatAnswer('goal') }}</v-chip>
                <v-chip label variant="tonal">{{ formatAnswer('diet') }}</v-chip>
                <v-chip label variant="tonal">{{ formatAnswer('mealsPerDay') }}</v-chip>
                <v-chip label variant="tonal">{{ formatAnswer('budget') }}</v-chip>
              </div>
            </v-card-text>
          </v-card>

          <v-row dense>
            <v-col v-for="plan in recommendedPlans" :key="plan.id" cols="12" md="6">
              <v-card class="result-plan-card h-100" rounded="xl" elevation="10">
                <v-img :src="plan.imageUrl || fallback" height="180" cover />
                <v-card-text>
                  <div class="d-flex align-start ga-3 mb-3">
                    <v-avatar color="primary" variant="tonal"><v-icon :icon="plan.icon || 'mdi-calendar-heart'" /></v-avatar>
                    <div>
                      <div class="text-h6 font-weight-black">{{ plan.name }}</div>
                      <div class="text-caption text-medium-emphasis">Scor potrivire: {{ plan.score }}%</div>
                    </div>
                  </div>
                  <p class="text-body-2 text-medium-emphasis">{{ plan.description }}</p>
                  <div class="plan-match-grid mb-4">
                    <div><strong>{{ plan.estimatedCalories }}</strong><span>kcal/zi</span></div>
                    <div><strong>{{ plan.mealsPerDay }}</strong><span>mese/zi</span></div>
                    <div><strong>{{ formatPrice(plan.estimatedPricePerDay) }}</strong><span>de la/zi</span></div>
                  </div>
                  <v-alert type="info" variant="tonal" density="comfortable" rounded="lg">
                    {{ matchReason(plan) }}
                  </v-alert>
                </v-card-text>
                <v-card-actions class="px-4 pb-4 flex-wrap ga-2">
                  <v-btn color="primary" variant="flat" @click="selectPlan(plan)">Alege planul</v-btn>
                  <v-btn color="primary" variant="tonal" @click="customizePlan(plan)">Personalizează</v-btn>
                  <v-btn variant="text" @click="details(plan)">Detalii</v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>

          <div class="d-flex flex-wrap ga-3 mt-5">
            <v-btn variant="tonal" prepend-icon="mdi-refresh" @click="showResults = false; stepIndex = 0">
              Refă quiz-ul
            </v-btn>
            <v-btn variant="tonal" :to="{ name: 'plans' }" prepend-icon="mdi-format-list-bulleted">
              Vezi toate planurile
            </v-btn>
          </div>
        </div>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show" timeout="2500" :color="snackbar.color">
      {{ snackbar.message }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { listMealPlans } from "../services/mealPlans.service";
import { presetPlans as fallbackPlans, saveSelectedPlanId } from "../utils/planCatalog";

const router = useRouter();
const fallback = "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80";

const answers = reactive({
  goal: null,
  household: null,
  mealsPerDay: null,
  diet: null,
  restrictions: null,
  activity: null,
  schedule: null,
  budget: null,
  flexibility: null,
});

const allSteps = [
  {
    key: "goal",
    short: "Obiectiv",
    icon: "mdi-target",
    title: "Care este obiectivul principal?",
    description: "Alege direcția alimentară. În funcție de răspuns, quiz-ul pune accent pe control caloric, proteine sau varietate.",
    options: [
      { title: "Slăbire controlată", value: "weightLoss", icon: "mdi-chart-line-variant", text: "Mese cu densitate calorică moderată și porții mai echilibrate." },
      { title: "Menținere", value: "maintenance", icon: "mdi-balance-scale", text: "Vrei organizare fără restricții agresive." },
      { title: "Masă musculară", value: "muscleGain", icon: "mdi-arm-flex-outline", text: "Prioritate pe proteine și mese mai consistente." },
      { title: "Stil echilibrat", value: "balanced", icon: "mdi-food-apple-outline", text: "Vrei să mănânci mai bine, fără obiectiv strict." },
    ],
  },
  {
    key: "household",
    short: "Pentru cine",
    icon: "mdi-account-group-outline",
    title: "Pentru cine comanzi de obicei?",
    description: "Asta ajută la estimarea flexibilității, cantității și tipului de plan potrivit.",
    options: [
      { title: "Doar pentru mine", value: "single", icon: "mdi-account-outline", text: "Plan individual, ușor de urmărit." },
      { title: "Eu + partener", value: "couple", icon: "mdi-account-multiple-outline", text: "Planuri care pot fi repetate sau combinate." },
      { title: "Familie / mai multe persoane", value: "family", icon: "mdi-home-heart", text: "Contează varietatea și opțiunile mai flexibile." },
    ],
  },
  {
    key: "mealsPerDay",
    short: "Mese/zi",
    icon: "mdi-numeric-3-circle-outline",
    title: "Câte mese vrei pe zi?",
    description: "Alegerea influențează planul recomandat și modul în care vei folosi meniul.",
    options: [
      { title: "2 mese", value: 2, icon: "mdi-numeric-2-circle-outline", text: "Pentru program aglomerat sau comandă simplificată." },
      { title: "3 mese", value: 3, icon: "mdi-numeric-3-circle-outline", text: "Mic dejun, prânz și cină." },
      { title: "4 mese", value: 4, icon: "mdi-numeric-4-circle-outline", text: "Mese principale plus gustări." },
    ],
  },
  {
    key: "diet",
    short: "Stil alimentar",
    icon: "mdi-leaf",
    title: "Ce stil alimentar preferi?",
    description: "Dacă alegi vegetarian, low carb sau high protein, recomandarea se ajustează automat.",
    options: [
      { title: "Normal / variat", value: "normal", icon: "mdi-silverware-fork-knife", text: "Fără restricții majore." },
      { title: "Vegetarian", value: "vegetarian", icon: "mdi-leaf", text: "Fără carne, cu surse vegetale de proteine." },
      { title: "High protein", value: "highProtein", icon: "mdi-arm-flex", text: "Mai multe proteine în fiecare zi." },
      { title: "Low carb", value: "lowCarb", icon: "mdi-chart-donut", text: "Carbohidrați controlați, legume și proteine." },
    ],
  },
  {
    key: "restrictions",
    short: "Restricții",
    icon: "mdi-alert-circle-outline",
    title: "Ai restricții sau ingrediente de evitat?",
    description: "Momentan răspunsul este folosit pentru recomandare și pentru a te trimite spre personalizare când e nevoie.",
    options: [
      { title: "Nu, nimic important", value: "none", icon: "mdi-check-circle-outline", text: "Poți folosi direct planurile prestabilite." },
      { title: "Alergeni / ingrediente specifice", value: "specific", icon: "mdi-alert-outline", text: "Recomandarea va pune accent pe personalizare." },
      { title: "Vreau control total", value: "strict", icon: "mdi-tune-vertical", text: "Planul personalizat devine varianta principală." },
    ],
  },
  {
    key: "activity",
    short: "Activitate",
    icon: "mdi-run-fast",
    title: "Cât de activ ești?",
    description: "Activitatea influențează recomandările pentru calorii, proteine și densitatea meselor.",
    options: [
      { title: "Sedentar", value: "low", icon: "mdi-seat-outline", text: "Muncă la birou, mișcare redusă." },
      { title: "Moderat", value: "moderate", icon: "mdi-walk", text: "Mișcare regulată sau antrenamente ocazionale." },
      { title: "Ridicat", value: "high", icon: "mdi-run-fast", text: "Antrenamente dese sau zile foarte active." },
    ],
  },
  {
    key: "schedule",
    short: "Program",
    icon: "mdi-clock-outline",
    title: "Cum arată programul tău zilnic?",
    description: "Un program aglomerat poate favoriza planuri simple și livrări planificate pe mai multe zile.",
    options: [
      { title: "Foarte aglomerat", value: "busy", icon: "mdi-briefcase-clock-outline", text: "Vrei cât mai puține decizii zilnice." },
      { title: "Previzibil", value: "regular", icon: "mdi-calendar-check-outline", text: "Poți folosi planuri pe 5 sau 7 zile." },
      { title: "Schimbător", value: "flexible", icon: "mdi-shuffle-variant", text: "Ai nevoie de meniu și plan personalizat." },
    ],
  },
  {
    key: "budget",
    short: "Buget",
    icon: "mdi-cash-multiple",
    title: "Ce buget preferi pe zi?",
    description: "Planurile pot varia în funcție de numărul de mese, ingrediente și obiectiv.",
    options: [
      { title: "Economic", value: "low", icon: "mdi-cash", text: "Vrei opțiuni eficiente ca preț." },
      { title: "Echilibrat", value: "medium", icon: "mdi-scale-balance", text: "Cel mai bun raport între varietate și preț." },
      { title: "Premium", value: "premium", icon: "mdi-diamond-stone", text: "Contează mai mult varietatea și ingredientele." },
    ],
  },
  {
    key: "flexibility",
    short: "Flexibilitate",
    icon: "mdi-pencil-ruler",
    title: "Cât de mult vrei să modifici planul?",
    description: "Poți porni de la o recomandare și să o personalizezi cu mesele din meniu.",
    options: [
      { title: "Vreau ceva gata făcut", value: "preset", icon: "mdi-check-decagram-outline", text: "Alegi planul și durata." },
      { title: "Vreau să schimb câteva mese", value: "edit", icon: "mdi-pencil-outline", text: "Pornești de la plan și personalizezi." },
      { title: "Vreau să-l construiesc eu", value: "custom", icon: "mdi-calendar-edit", text: "Plan personalizat complet." },
    ],
  },
];

const stepIndex = ref(0);
const showResults = ref(false);
const loading = ref(false);
const error = ref("");
const backendPlans = ref([]);
const snackbar = reactive({ show: false, message: "", color: "success" });

const plans = computed(() => backendPlans.value.length ? backendPlans.value : fallbackPlans);

const visibleSteps = computed(() => {
  const base = allSteps.filter((step) => {
    if (step.key === "activity" && answers.goal === "balanced" && answers.diet === "normal") return true;
    return true;
  });
  return base;
});

const currentStep = computed(() => visibleSteps.value[stepIndex.value] || visibleSteps.value[0]);
const progress = computed(() => Math.round(((stepIndex.value + 1) / visibleSteps.value.length) * 100));
const isComplete = computed(() => visibleSteps.value.every((step) => hasAnswer(step.key)));

const currentSummary = computed(() => {
  const parts = [formatAnswer("goal"), formatAnswer("diet"), formatAnswer("mealsPerDay")].filter((x) => x && x !== "—");
  return parts.length ? parts.join(" · ") : "începe cu obiectivul";
});

function hasAnswer(key) {
  return answers[key] !== null && answers[key] !== undefined && answers[key] !== "";
}

function optionFor(key) {
  const step = allSteps.find((entry) => entry.key === key);
  return step?.options?.find((option) => option.value === answers[key]);
}

function formatAnswer(key) {
  return optionFor(key)?.title || "—";
}

function choose(key, value) {
  answers[key] = value;
}

function nextStep() {
  if (!hasAnswer(currentStep.value.key)) return;
  stepIndex.value = Math.min(stepIndex.value + 1, visibleSteps.value.length - 1);
}

function prevStep() {
  stepIndex.value = Math.max(stepIndex.value - 1, 0);
}

function resetQuiz() {
  Object.keys(answers).forEach((key) => { answers[key] = null; });
  stepIndex.value = 0;
  showResults.value = false;
}

function planScore(plan) {
  const id = plan.id;
  let score = 35;

  if (answers.goal === "weightLoss" && id === "weight-loss") score += 32;
  if (answers.goal === "muscleGain" && id === "high-protein") score += 32;
  if ((answers.goal === "maintenance" || answers.goal === "balanced") && id === "balanced") score += 22;
  if (answers.diet === "vegetarian" && id === "vegetarian") score += 38;
  if (answers.diet === "highProtein" && id === "high-protein") score += 30;
  if (answers.diet === "lowCarb" && (id === "low-carb" || id === "weight-loss")) score += 28;
  if (answers.activity === "high" && id === "high-protein") score += 18;
  if (answers.activity === "low" && id === "weight-loss") score += 12;
  if (answers.schedule === "busy" && ["balanced", "office-lifestyle"].includes(id)) score += 14;
  if (answers.schedule === "flexible" && ["balanced", "vegetarian"].includes(id)) score += 8;
  if (answers.budget === "low" && Number(plan.estimatedPricePerDay || 0) <= 90) score += 10;
  if (answers.budget === "premium" && Number(plan.estimatedPricePerDay || 0) >= 100) score += 6;
  if (answers.flexibility === "preset" && ["balanced", "weight-loss", "high-protein"].includes(id)) score += 8;
  if (["edit", "custom"].includes(answers.flexibility)) score += 4;
  if (["specific", "strict"].includes(answers.restrictions)) score -= id === "balanced" ? 0 : 2;

  return Math.max(1, Math.min(99, score));
}

const recommendedPlans = computed(() => {
  return plans.value
    .map((plan) => ({ ...plan, score: planScore(plan) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
});

const resultExplanation = computed(() => {
  if (answers.flexibility === "custom" || answers.restrictions === "strict") {
    return "Răspunsurile tale indică nevoia de control ridicat. Poți porni de la recomandări, dar planul personalizat este cea mai bună zonă pentru ajustări fine.";
  }
  if (answers.diet === "vegetarian") return "Preferința vegetariană are prioritate, apoi am ținut cont de obiectiv, program și buget.";
  if (answers.goal === "muscleGain" || answers.activity === "high") return "Pentru obiectiv activ sau masă musculară, recomandările favorizează aportul de proteine și mese mai consistente.";
  if (answers.goal === "weightLoss") return "Pentru slăbire, recomandările favorizează control caloric și mese ușor de repetat.";
  return "Recomandările favorizează echilibrul, varietatea și flexibilitatea în comandă.";
});

function matchReason(plan) {
  if (plan.id === "vegetarian") return "Potrivit când preferința principală este un meniu fără carne și cu surse vegetale de proteine.";
  if (plan.id === "high-protein") return "Potrivit pentru activitate ridicată, sațietate și obiective de fitness.";
  if (plan.id === "weight-loss") return "Potrivit pentru control caloric și mese mai ușor de urmărit.";
  if (plan.id === "low-carb") return "Potrivit când vrei carbohidrați mai controlați și mese cu legume/proteine.";
  return "Potrivit pentru menținere, varietate și organizare zilnică fără restricții dure.";
}

function finishQuiz() {
  if (!isComplete.value) return;
  showResults.value = true;
}

function selectPlan(plan) {
  saveSelectedPlanId(plan.id);
  snackbar.color = "success";
  snackbar.message = `Planul „${plan.name}” a fost selectat.`;
  snackbar.show = true;
}

function customizePlan(plan) {
  selectPlan(plan);
  router.push({ name: "plan", query: { plan: plan.id } });
}

function details(plan) {
  selectPlan(plan);
  router.push({ name: "planDetails", params: { id: plan.id } });
}

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

watch(visibleSteps, () => {
  if (stepIndex.value > visibleSteps.value.length - 1) stepIndex.value = visibleSteps.value.length - 1;
});

onMounted(async () => {
  loading.value = true;
  try {
    backendPlans.value = await listMealPlans();
  } catch (e) {
    error.value = e?.message || "Nu am putut încărca planurile din backend.";
    backendPlans.value = [];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.quiz-page { width: 100%; }
.quiz-hero, .step-sidebar, .question-card, .results-card, .result-plan-card, .quiz-preview-card {
  border: 1px solid rgba(255,255,255,.08);
  background: rgba(255,255,255,.045) !important;
}
.quiz-hero {
  padding: clamp(26px, 4vw, 50px);
  border-radius: 34px;
  background:
    radial-gradient(circle at 18% 18%, rgba(255, 184, 77, .16), transparent 28rem),
    radial-gradient(circle at 90% 20%, rgba(45, 137, 255, .14), transparent 28rem),
    linear-gradient(135deg, rgba(22, 18, 12, .9), rgba(9, 12, 14, .94));
}
.quiz-title, .question-title { font-size: clamp(2rem, 4.5vw, 4rem); line-height: .98; font-weight: 950; letter-spacing: -.055em; }
.question-title { font-size: clamp(1.7rem, 3.2vw, 3rem); }
.quiz-subtitle { max-width: 820px; color: rgba(255,255,255,.66); font-size: 1.07rem; }
.step-sidebar { position: sticky; top: 102px; }
.step-link {
  display: flex; gap: 12px; align-items: center; width: 100%; padding: 12px; border-radius: 16px;
  color: inherit; text-align: left; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.035); cursor: pointer;
}
.step-link > span { width: 30px; height: 30px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; background: rgba(255,255,255,.08); font-weight: 900; }
.step-link strong, .step-link small { display: block; }
.step-link small { color: rgba(255,255,255,.55); }
.step-link--active { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), .12); }
.step-link--done > span { background: rgba(76, 175, 80, .24); color: #7ee29a; }
.quiz-options-grid { display: grid; grid-template-columns: repeat(2, minmax(220px, 1fr)); gap: 14px; }
.quiz-option-card {
  display: grid; gap: 8px; align-content: start; min-height: 150px; padding: 18px; border-radius: 22px;
  color: inherit; text-align: left; border: 1px solid rgba(255,255,255,.09); background: rgba(255,255,255,.045); cursor: pointer;
  transition: transform .18s ease, border-color .18s ease, background .18s ease;
}
.quiz-option-card:hover { transform: translateY(-2px); border-color: rgba(var(--v-theme-primary), .5); }
.quiz-option-card--active { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), .14); }
.quiz-option-card .v-icon { color: rgb(var(--v-theme-primary)); }
.quiz-option-card span { color: rgba(255,255,255,.64); }
.plan-match-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.plan-match-grid > div { padding: 10px; border-radius: 14px; background: rgba(255,255,255,.055); text-align: center; }
.plan-match-grid strong, .plan-match-grid span { display: block; }
.plan-match-grid span { color: rgba(255,255,255,.58); font-size: .72rem; }
@media (max-width: 960px) { .step-sidebar { position: static; } .quiz-options-grid { grid-template-columns: 1fr; } }
</style>
