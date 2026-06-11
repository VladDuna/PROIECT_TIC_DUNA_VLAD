<template>
  <div class="home-page">
    <section class="home-hero mb-8">
      <v-row align="center" class="fill-height">
        <v-col cols="12" lg="6">
          <div class="page-kicker mb-3"><v-icon icon="mdi-sprout-outline" size="18" /> CalenDiet meal delivery</div>
          <h1 class="hero-title mb-4">Mese sănătoase, planuri flexibile și livrare organizată în jurul programului tău.</h1>
          <p class="hero-subtitle mb-6">
            Alege mese individuale, comandă un plan prestabilit pe mai multe zile sau construiește un plan personalizat cu informații clare despre calorii, macronutrienți, ingrediente și alergeni.
          </p>
          <div class="d-flex flex-wrap ga-3 mb-7">
            <v-btn color="primary" size="large" variant="flat" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">Comandă din meniu</v-btn>
            <v-btn color="primary" size="large" variant="tonal" :to="{ name: 'plans' }" prepend-icon="mdi-calendar-heart">Vezi planurile</v-btn>
            <v-btn size="large" variant="text" :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline">Pornește quiz-ul</v-btn>
          </div>
          <v-row class="hero-metrics" dense>
            <v-col v-for="metric in metrics" :key="metric.label" cols="6" sm="3">
              <v-card rounded="xl" variant="tonal" class="metric-card">
                <div class="metric-value">{{ metric.value }}</div>
                <div class="metric-label">{{ metric.label }}</div>
              </v-card>
            </v-col>
          </v-row>
        </v-col>

        <v-col cols="12" lg="6">
          <div class="hero-panel">
            <div class="hero-slideshow">
              <v-img class="hero-img-main" :src="currentHeroImage.src" cover />
              <div class="hero-slide-caption">
                <div class="text-caption text-medium-emphasis">{{ currentHeroImage.kicker }}</div>
                <strong>{{ currentHeroImage.title }}</strong>
                <span>{{ currentHeroImage.text }}</span>
              </div>
              <div class="hero-slide-dots" aria-label="Imagini dashboard">
                <button
                  v-for="(slide, index) in heroSlides"
                  :key="slide.src"
                  type="button"
                  :class="{ active: index === heroSlideIndex }"
                  :aria-label="`Imagine ${index + 1}`"
                  @click="setHeroSlide(index)"
                />
              </div>
            </div>
            <div class="hero-info-grid">
              <v-card rounded="xl" class="hero-mini-card" elevation="10">
                <v-card-text>
                  <div class="text-caption text-medium-emphasis">Plan selectat</div>
                  <div class="font-weight-black text-h6">{{ activePlan?.name || 'Alege un plan' }}</div>
                  <div class="text-body-2 text-medium-emphasis">
                    <span v-if="activePlan">{{ activePlan.estimatedCalories }} kcal/zi · {{ activePlan.mealsPerDay }} mese/zi</span>
                    <span v-else>Quiz-ul îți recomandă automat variante potrivite.</span>
                  </div>
                  <v-btn class="mt-3" color="primary" variant="tonal" size="small" :to="{ name: activePlan ? 'plan' : 'planQuiz' }">
                    {{ activePlan ? 'Personalizează' : 'Fă quiz-ul' }}
                  </v-btn>
                </v-card-text>
              </v-card>
              <v-card rounded="xl" class="hero-mini-card" elevation="10">
                <v-card-text>
                  <div class="text-caption text-medium-emphasis">În coș</div>
                  <div class="font-weight-black text-h6">{{ cart.totalItems }} produse</div>
                  <div class="text-body-2 text-medium-emphasis">{{ formatPrice(cart.total) }} înainte de taxe și promoții.</div>
                  <v-btn class="mt-3" color="primary" variant="flat" size="small" :to="{ name: 'cart' }">Vezi coșul</v-btn>
                </v-card-text>
              </v-card>
            </div>
          </div>
        </v-col>
      </v-row>
    </section>

    <section class="section-block section-green mb-8">
      <div class="section-heading mb-5">
        <div>
          <div class="page-kicker mb-2"><v-icon icon="mdi-timeline-check-outline" size="18" /> Cum funcționează</div>
          <h2>Alegi direcția, alegi mesele, finalizezi comanda.</h2>
        </div>
        <v-btn variant="tonal" :to="{ name: 'howItWorks' }" append-icon="mdi-arrow-right">Detalii</v-btn>
      </div>
      <v-row dense>
        <v-col v-for="step in flowSteps" :key="step.title" cols="12" md="3">
          <v-card class="flow-card h-100" rounded="xl" elevation="8">
            <v-card-text>
              <v-avatar :color="step.color" variant="tonal" size="52" class="mb-4"><v-icon :icon="step.icon" /></v-avatar>
              <div class="text-h6 font-weight-bold mb-2">{{ step.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ step.text }}</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <section class="section-block section-warm mb-8">
      <v-row align="center">
        <v-col cols="12" lg="5">
          <div class="page-kicker mb-3"><v-icon icon="mdi-food-apple-outline" size="18" /> Meniu & planuri</div>
          <h2 class="section-title mb-3">Meniu concret pentru mese individuale, planuri pentru organizare pe mai multe zile.</h2>
          <p class="section-text mb-5">
            CalenDiet separă clar două decizii: planul stabilește direcția alimentară, iar meniul îți permite să alegi mesele efective. Poți combina mese individuale cu planuri în același coș.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-btn color="primary" variant="flat" :to="{ name: 'recipes' }">Vezi meniul</v-btn>
            <v-btn color="primary" variant="tonal" :to="{ name: 'plans' }">Alege plan</v-btn>
            <v-btn variant="text" :to="{ name: 'plan' }">Plan personalizat</v-btn>
          </div>
        </v-col>
        <v-col cols="12" lg="7">
          <v-row dense>
            <v-col v-for="card in foodCards" :key="card.title" cols="12" sm="4">
              <v-card rounded="xl" class="food-preview-card h-100" elevation="10">
                <v-img :src="card.image" height="180" cover />
                <v-card-text>
                  <div class="font-weight-bold mb-1">{{ card.title }}</div>
                  <div class="text-body-2 text-medium-emphasis">{{ card.text }}</div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </section>

    <section class="section-block section-blue mb-8">
      <div class="section-heading mb-5">
        <div>
          <div class="page-kicker mb-2"><v-icon icon="mdi-star-four-points-outline" size="18" /> Beneficii</div>
          <h2>Gândit pentru control, flexibilitate și economie de timp.</h2>
        </div>
      </div>
      <v-row dense>
        <v-col v-for="benefit in benefits" :key="benefit.title" cols="12" sm="6" lg="3">
          <v-hover v-slot="{ isHovering, props }">
            <v-card v-bind="props" class="benefit-card h-100" :class="{ 'benefit-card--active': isHovering }" rounded="xl" elevation="8">
              <v-card-text>
                <v-avatar :color="benefit.color" variant="tonal" size="48" class="mb-4"><v-icon :icon="benefit.icon" /></v-avatar>
                <div class="text-h6 font-weight-bold mb-2">{{ benefit.title }}</div>
                <div class="text-body-2 text-medium-emphasis mb-3">{{ benefit.text }}</div>
                <v-chip size="small" label variant="tonal">{{ benefit.tag }}</v-chip>
              </v-card-text>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
    </section>

    <section class="section-block section-trust mb-8">
      <v-row align="center">
        <v-col cols="12" lg="6">
          <div class="page-kicker mb-3"><v-icon icon="mdi-shield-check-outline" size="18" /> Transparență & încredere</div>
          <h2 class="section-title mb-3">Mese cu informații clare, ingrediente vizibile și livrare previzibilă.</h2>
          <p class="section-text mb-5">
            Înainte de checkout vezi ingredientele, alergenii, valorile nutriționale, taxele, reducerea promoțională și metoda de plată. Astfel decizia nu depinde doar de imagine, ci și de date concrete.
          </p>
          <v-row dense>
            <v-col v-for="item in trustItems" :key="item.title" cols="12" sm="6">
              <v-card rounded="xl" variant="tonal" class="trust-card">
                <v-card-text>
                  <v-icon :icon="item.icon" color="primary" class="mb-2" />
                  <div class="font-weight-bold">{{ item.title }}</div>
                  <div class="text-body-2 text-medium-emphasis">{{ item.text }}</div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="12" lg="6">
          <div class="trust-visual">
            <v-img :src="images.trust" cover class="trust-image" />
            <v-card rounded="xl" class="trust-note" elevation="12">
              <v-card-text>
                <div class="text-caption text-medium-emphasis">Standard CalenDiet</div>
                <div class="font-weight-black text-h6">ingredient + macro + alergen + preț</div>
                <div class="text-body-2 text-medium-emphasis">Fiecare masă este ușor de comparat înainte să ajungă în coș.</div>
              </v-card-text>
            </v-card>
          </div>
        </v-col>
      </v-row>
    </section>

    <section class="section-block section-coverage-preview mb-8">
      <v-row align="center" class="coverage-preview-row">
        <v-col cols="12" lg="5">
          <div class="page-kicker mb-3"><v-icon icon="mdi-map-marker-radius-outline" size="18" /> Zonă de livrare</div>
          <h2 class="section-title mb-3">București ca zonă principală, Ilfov apropiat ca extindere.</h2>
          <p class="section-text mb-5">
            Zona de acoperire este prezentată pe larg în pagina „Cum funcționează”, unde utilizatorul poate vedea aria principală de livrare și zonele limitrofe disponibile.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip prepend-icon="mdi-city-variant-outline" color="primary" variant="tonal" label>București</v-chip>
            <v-chip prepend-icon="mdi-map-marker-radius-outline" color="success" variant="tonal" label>Ilfov apropiat</v-chip>
            <v-chip prepend-icon="mdi-clock-outline" color="info" variant="tonal" label>08:00–20:00</v-chip>
          </div>
          <v-btn class="mt-5" color="primary" variant="flat" :to="{ name: 'howItWorks' }" append-icon="mdi-arrow-right">Vezi aria de acoperire</v-btn>
        </v-col>
        <v-col cols="12" lg="7">
          <div class="coverage-preview-card">
            <div class="coverage-preview-map">
              <div class="coverage-preview-ring coverage-preview-ring--outer"></div>
              <div class="coverage-preview-ring coverage-preview-ring--inner"></div>
              <div class="coverage-preview-city coverage-preview-city--main">București</div>
              <div class="coverage-preview-city coverage-preview-city--north">Otopeni</div>
              <div class="coverage-preview-city coverage-preview-city--east">Voluntari</div>
              <div class="coverage-preview-city coverage-preview-city--west">Chiajna</div>
              <div class="coverage-preview-city coverage-preview-city--south">Popești-Leordeni</div>
            </div>
            <div class="coverage-preview-note">
              <strong>Livrare planificată</strong>
              <span>Aria exactă se verifică în fluxul de livrare și poate fi extinsă gradual.</span>
            </div>
          </div>
        </v-col>
      </v-row>
    </section>

  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useCartStore } from "../stores/cart";
import { getPlanById, getSelectedPlanId } from "../utils/planCatalog";
import { listMealPlans } from "../services/mealPlans.service";

const cart = useCartStore();
const selectedPlanId = ref(getSelectedPlanId());
const mealPlans = ref([]);
const activePlan = computed(() => getPlanById(selectedPlanId.value, mealPlans.value));

const images = {
  trust: "https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=1200&q=80",
};

const heroSlides = [
  {
    src: "https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?auto=format&fit=crop&w=1200&q=80",
    kicker: "Meniu echilibrat",
    title: "Bowl-uri, salate și mese complete",
    text: "Mese individuale cu valori nutriționale clare și preț vizibil înainte de checkout.",
  },
  {
    src: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80",
    kicker: "Planuri flexibile",
    title: "Organizare pe 1, 5 sau 7 zile",
    text: "Alegi un plan prestabilit și îl poți adapta după programul tău.",
  },
  {
    src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    kicker: "Ingrediente vizibile",
    title: "Decizii bazate pe date, nu doar pe poze",
    text: "Calorii, proteine, carbohidrați, fibre, alergeni și taxe afișate transparent.",
  },
  {
    src: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=1200&q=80",
    kicker: "Livrare planificată",
    title: "Mese pentru acasă sau birou",
    text: "Adrese salvate, intervale de livrare și comenzi recurente mai ușor de refăcut.",
  },
];

const heroSlideIndex = ref(0);
let heroIntervalId = null;
const currentHeroImage = computed(() => heroSlides[heroSlideIndex.value] || heroSlides[0]);

const metrics = [
  { value: "08–20", label: "suport zilnic" },
  { value: "6+", label: "planuri active" },
  { value: "180 lei", label: "livrare gratuită" },
  { value: "Stripe", label: "plată online" },
];

const flowSteps = [
  { icon: "mdi-lightbulb-on-outline", color: "primary", title: "Primești recomandare", text: "Quiz-ul te ajută să alegi un plan în funcție de obiectiv, preferințe și ritmul zilnic." },
  { icon: "mdi-calendar-heart", color: "success", title: "Alegi planul", text: "Planurile au durată, preț pe zi, exemple de mese și direcție nutrițională clară." },
  { icon: "mdi-silverware-fork-knife", color: "warning", title: "Selectezi mesele", text: "Meniul afișează calorii, proteine, carbohidrați, fibre, ingrediente și alergeni." },
  { icon: "mdi-truck-fast-outline", color: "info", title: "Finalizezi livrarea", text: "Checkout-ul folosește adrese salvate, taxe calculate și metode de plată flexibile." },
];

const foodCards = [
  { title: "Mese echilibrate", text: "Preparate cu carbohidrați, proteine și legume în proporții clare.", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80" },
  { title: "High protein", text: "Opțiuni potrivite pentru obiective de fitness și sațietate mai bună.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80" },
  { title: "Vegetarian", text: "Mese fără carne, cu ingrediente variate și aport nutritiv echilibrat.", image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=900&q=80" },
];

const benefits = [
  { icon: "mdi-leaf", color: "success", title: "Ingrediente clare", text: "Fiecare masă afișează ingrediente și alergeni pentru decizii mai sigure.", tag: "transparență" },
  { icon: "mdi-chart-donut", color: "primary", title: "Valori nutriționale", text: "Calorii și macronutrienți vizibili înainte de adăugarea în coș.", tag: "macro tracking" },
  { icon: "mdi-calendar-clock", color: "warning", title: "Planificare flexibilă", text: "Poți comanda mese individuale, pachete pe mai multe zile sau un plan personalizat.", tag: "1 / 5 / 7 zile" },
  { icon: "mdi-credit-card-check-outline", color: "info", title: "Checkout complet", text: "Comenzi, taxe, reduceri, statusuri și plată online prin Stripe.", tag: "plată sigură" },
];

const trustItems = [
  { icon: "mdi-basket-outline", title: "Aprovizionare controlată", text: "Meniul este construit în jurul ingredientelor proaspete, ușor de identificat în fiecare masă." },
  { icon: "mdi-label-percent-outline", title: "Taxe vizibile", text: "Subtotalul, livrarea, serviciul, ambalarea și reducerile apar separat în coș și checkout." },
  { icon: "mdi-food-variant", title: "Preparare orientată pe obiectiv", text: "Mesele sunt grupate după stil: balanced, high protein, vegetarian, low carb sau weight loss." },
  { icon: "mdi-truck-check-outline", title: "Livrare planificată", text: "Adresele salvate și intervalele de livrare fac comenzile recurente mai rapide." },
];

function setHeroSlide(index) {
  heroSlideIndex.value = Number(index) || 0;
}

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

onMounted(async () => {
  heroIntervalId = window.setInterval(() => {
    heroSlideIndex.value = (heroSlideIndex.value + 1) % heroSlides.length;
  }, 14000);
  cart.loadFromStorage();
  try {
    mealPlans.value = await listMealPlans();
  } catch {
    mealPlans.value = [];
  }
});

onBeforeUnmount(() => {
  if (heroIntervalId) window.clearInterval(heroIntervalId);
});
</script>

<style scoped>
.home-hero, .section-block { border-radius: 34px; border: 1px solid rgba(255,255,255,0.08); overflow: hidden; }
.home-hero { padding: clamp(30px, 4vw, 52px); background: radial-gradient(circle at 22% 12%, rgba(93, 214, 137, 0.22), transparent 28rem), linear-gradient(135deg, rgba(20, 34, 25, 0.94), rgba(11, 12, 11, 0.9)); }
.hero-title { max-width: 820px; font-size: clamp(2.1rem, 4.9vw, 4.35rem); line-height: 1.02; font-weight: 950; letter-spacing: -0.065em; }
.hero-subtitle, .section-text { color: rgba(255,255,255,0.68); font-size: 1.04rem; line-height: 1.62; }
.metric-card { padding: 14px 15px; background: rgba(255,255,255,0.06) !important; }
.metric-value { font-size: 1.35rem; font-weight: 950; }
.metric-label { color: rgba(255,255,255,0.6); font-size: .82rem; }
.hero-panel { display: grid; gap: 14px; }
.hero-slideshow { position: relative; overflow: hidden; border-radius: 32px; }
.hero-img-main { height: 390px; border-radius: 32px; border: 1px solid rgba(255,255,255,.1); box-shadow: 0 24px 80px rgba(0,0,0,.35); }
.hero-slide-caption { position: absolute; left: 22px; bottom: 22px; max-width: 360px; padding: 16px 18px; border-radius: 22px; background: rgba(12, 18, 14, .84); border: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(10px); box-shadow: 0 18px 45px rgba(0,0,0,.28); }
.hero-slide-caption strong, .hero-slide-caption span { display: block; }
.hero-slide-caption strong { margin-top: 3px; font-size: 1.05rem; line-height: 1.15; }
.hero-slide-caption span { margin-top: 5px; color: rgba(255,255,255,.68); font-size: .88rem; line-height: 1.38; }
.hero-slide-dots { position: absolute; right: 22px; bottom: 22px; display: flex; gap: 8px; padding: 8px 10px; border-radius: 999px; background: rgba(8, 11, 9, .66); border: 1px solid rgba(255,255,255,.1); }
.hero-slide-dots button { width: 9px; height: 9px; border: 0; border-radius: 999px; background: rgba(255,255,255,.42); cursor: pointer; padding: 0; }
.hero-slide-dots button.active { width: 24px; background: rgb(var(--v-theme-primary)); }
.hero-info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.hero-mini-card { background: rgba(255,255,255,.055) !important; border: 1px solid rgba(255,255,255,.08); }
.section-block { padding: clamp(24px, 4vw, 44px); }
.section-green { background: linear-gradient(135deg, rgba(17, 41, 29, .84), rgba(18, 19, 18, .92)); }
.section-warm { background: radial-gradient(circle at right top, rgba(255, 184, 77, .16), transparent 25rem), rgba(255,255,255,.035); }
.section-blue { background: radial-gradient(circle at left top, rgba(45, 137, 255, .14), transparent 25rem), rgba(255,255,255,.035); }
.section-trust { background: radial-gradient(circle at right bottom, rgba(93, 214, 137, .16), transparent 28rem), rgba(255,255,255,.04); }
.section-heading { display: flex; align-items: end; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
.section-heading h2, .section-title { font-size: clamp(1.7rem, 3.5vw, 3rem); font-weight: 950; letter-spacing: -0.045em; line-height: 1; }
.flow-card, .benefit-card, .food-preview-card, .trust-card { background: rgba(255,255,255,.055) !important; border: 1px solid rgba(255,255,255,.08); }
.food-preview-card { overflow: hidden; }
.benefit-card { transition: transform .18s ease, border-color .18s ease; }
.benefit-card--active { transform: translateY(-4px); border-color: rgba(var(--v-theme-primary), .42); }
.trust-visual { position: relative; min-height: 430px; }
.trust-image { height: 430px; border-radius: 30px; border: 1px solid rgba(255,255,255,.1); }
.trust-note { position: absolute; left: 24px; bottom: 24px; max-width: 390px; background: rgba(28,31,28,.92) !important; border: 1px solid rgba(255,255,255,.1); }

.section-coverage-preview { background: radial-gradient(circle at left top, rgba(33, 150, 243, .15), transparent 28rem), radial-gradient(circle at right bottom, rgba(93, 214, 137, .18), transparent 26rem), rgba(255,255,255,.04); }
.coverage-preview-card { position: relative; min-height: 380px; overflow: hidden; border-radius: 30px; border: 1px solid rgba(255,255,255,.1); background: linear-gradient(135deg, rgba(14, 34, 24, .95), rgba(11, 12, 12, .88)); box-shadow: 0 24px 70px rgba(0,0,0,.28); }
.coverage-preview-map { position: absolute; inset: 22px; border-radius: 26px; overflow: hidden; background: radial-gradient(circle at 30% 35%, rgba(93,214,137,.3), transparent 18rem), linear-gradient(135deg, rgba(31, 66, 49, .8), rgba(25, 28, 24, .88)); }
.coverage-preview-map::before { content: ""; position: absolute; inset: 0; opacity: .32; background-image: linear-gradient(rgba(255,255,255,.11) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.11) 1px, transparent 1px); background-size: 58px 58px; }
.coverage-preview-ring { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 46% 54% 48% 52%; pointer-events: none; }
.coverage-preview-ring--outer { width: 78%; height: 72%; border: 2px dashed rgba(39, 196, 106, .72); background: rgba(39, 196, 106, .1); }
.coverage-preview-ring--inner { width: 50%; height: 46%; border: 3px solid rgba(0, 200, 83, .86); background: rgba(0, 200, 83, .22); box-shadow: 0 0 80px rgba(0,200,83,.18); }
.coverage-preview-city { position: absolute; z-index: 2; padding: 8px 11px; border-radius: 999px; color: #fff; background: rgba(12, 24, 19, .88); border: 1px solid rgba(255,255,255,.12); font-size: .82rem; font-weight: 900; box-shadow: 0 14px 34px rgba(0,0,0,.28); }
.coverage-preview-city--main { left: 50%; top: 50%; transform: translate(-50%, -50%); background: rgba(0, 168, 107, .92); }
.coverage-preview-city--north { left: 47%; top: 18%; }
.coverage-preview-city--east { right: 17%; top: 42%; }
.coverage-preview-city--west { left: 14%; top: 44%; }
.coverage-preview-city--south { right: 22%; bottom: 18%; }
.coverage-preview-note { position: absolute; left: 42px; bottom: 42px; z-index: 3; max-width: 330px; padding: 18px; border-radius: 22px; background: rgba(14, 27, 22, .92); border: 1px solid rgba(255,255,255,.1); backdrop-filter: blur(8px); }
.coverage-preview-note strong, .coverage-preview-note span { display: block; }
.coverage-preview-note span { margin-top: 5px; color: rgba(255,255,255,.68); font-size: .92rem; }

@media (max-width: 960px) { .hero-img-main, .trust-image { height: 320px; } .hero-slide-caption { left: 16px; right: 16px; bottom: 16px; max-width: none; } .hero-info-grid { grid-template-columns: 1fr; } .trust-note { position: relative; left: auto; bottom: auto; margin-top: 14px; } }

@media (max-width: 760px) {
  .coverage-preview-card { min-height: 340px; }
  .coverage-preview-map { inset: 14px; }
  .coverage-preview-note { left: 24px; right: 24px; bottom: 24px; max-width: none; }
}
</style>
