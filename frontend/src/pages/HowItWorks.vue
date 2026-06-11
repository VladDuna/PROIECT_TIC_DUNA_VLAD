<template>
  <div class="how-page">
    <section class="how-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-route" size="18" /> Cum funcționează</div>
          <h1 class="how-title mb-3">Un flux simplu: recomandare, plan, meniu, checkout și livrare.</h1>
          <p class="how-subtitle mb-5">
            CalenDiet poate fi folosit în mai multe moduri: pornești de la quiz, alegi direct un plan, comanzi mese individuale sau construiești un plan personalizat din meniul existent.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-btn color="primary" variant="flat" :to="{ name: 'planQuiz' }" prepend-icon="mdi-lightbulb-on-outline">Începe cu quiz-ul</v-btn>
            <v-btn color="primary" variant="tonal" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">Vezi meniul</v-btn>
          </div>
        </v-col>
        <v-col cols="12" lg="5">
          <v-img class="hero-image" src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1100&q=80" height="400" cover />
        </v-col>
      </v-row>
    </section>

    <section class="how-section mb-6">
      <div class="section-heading mb-5">
        <div>
          <div class="page-kicker mb-2"><v-icon icon="mdi-format-list-checks" size="18" /> Flux standard</div>
          <h2>Pașii principali pentru o comandă completă</h2>
        </div>
      </div>

      <div class="timeline-flow">
        <article v-for="(step, index) in steps" :key="step.title" class="timeline-card">
          <div class="timeline-number">{{ index + 1 }}</div>
          <div class="timeline-content">
            <v-row align="center">
              <v-col cols="12" md="5">
                <v-img :src="step.image" class="step-image" height="260" cover />
              </v-col>
              <v-col cols="12" md="7">
                <v-avatar :color="step.color" variant="tonal" size="56" class="mb-3"><v-icon :icon="step.icon" /></v-avatar>
                <h3 class="step-title mb-2">{{ step.title }}</h3>
                <p class="text-medium-emphasis mb-4">{{ step.text }}</p>

                <v-row dense>
                  <v-col cols="12" sm="6">
                    <v-card rounded="lg" variant="tonal" class="pa-3 h-100">
                      <div class="font-weight-bold mb-1">Ce faci aici</div>
                      <div class="text-body-2 text-medium-emphasis">{{ step.action }}</div>
                    </v-card>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-card rounded="lg" variant="tonal" class="pa-3 h-100">
                      <div class="font-weight-bold mb-1">Recomandare</div>
                      <div class="text-body-2 text-medium-emphasis">{{ step.recommendation }}</div>
                    </v-card>
                  </v-col>
                </v-row>

                <div class="d-flex flex-wrap ga-2 mt-4">
                  <v-chip v-for="tag in step.tags" :key="tag" label size="small" variant="tonal">{{ tag }}</v-chip>
                </div>
              </v-col>
            </v-row>
          </div>
        </article>
      </div>
    </section>

    <section class="how-section how-alternatives mb-6">
      <div class="section-heading mb-5">
        <div>
          <div class="page-kicker mb-2"><v-icon icon="mdi-shuffle-variant" size="18" /> Alte moduri de utilizare</div>
          <h2>Nu trebuie să începi mereu cu quiz-ul.</h2>
        </div>
      </div>
      <v-row dense>
        <v-col v-for="mode in usageModes" :key="mode.title" cols="12" md="4">
          <v-card rounded="xl" elevation="8" class="mode-card h-100">
            <v-card-text>
              <v-avatar color="primary" variant="tonal" size="52" class="mb-4"><v-icon :icon="mode.icon" /></v-avatar>
              <div class="text-h6 font-weight-bold mb-2">{{ mode.title }}</div>
              <p class="text-body-2 text-medium-emphasis mb-4">{{ mode.text }}</p>
              <v-btn :to="mode.to" variant="tonal" color="primary">{{ mode.cta }}</v-btn>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <section class="how-section how-delivery mb-6">
      <v-row align="center">
        <v-col cols="12" md="5">
          <v-img class="rounded-image" src="https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=1000&q=80" height="350" cover />
        </v-col>
        <v-col cols="12" md="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-truck-delivery-outline" size="18" /> Livrare</div>
          <h2 class="section-title mb-3">Adrese salvate, interval preferat și costuri vizibile înainte de plată.</h2>
          <p class="section-text mb-4">
            În checkout, utilizatorul poate folosi o adresă salvată, poate alege data livrării și vede separat subtotalul, taxa de serviciu, taxa de ambalare, livrarea, reducerile și totalul final.
          </p>
          <v-row dense>
            <v-col v-for="item in delivery" :key="item.title" cols="12" sm="6">
              <v-card rounded="lg" variant="tonal" class="pa-3 h-100">
                <div class="font-weight-bold mb-1"><v-icon :icon="item.icon" class="mr-1" /> {{ item.title }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ item.text }}</div>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </section>

    <section class="how-section how-coverage-map mb-6">
      <DeliveryCoverageMap
        compact
        title="Aria de acoperire pentru livrare"
        subtitle="București este zona principală de livrare, iar localitățile apropiate din Ilfov sunt tratate ca extindere disponibilă în funcție de adresă și interval."
      />
    </section>

  </div>
</template>

<script setup>
import DeliveryCoverageMap from "../components/DeliveryCoverageMap.vue";

const steps = [
  {
    icon: "mdi-lightbulb-on-outline", color: "primary", title: "Primești recomandare",
    text: "Quiz-ul identifică obiectivul, preferințele alimentare, numărul de mese, activitatea, bugetul și nivelul de personalizare dorit.",
    action: "Răspunzi pe pași. În funcție de alegeri, primești una sau mai multe recomandări de planuri.",
    recommendation: "Folosește quiz-ul când nu știi ce plan ți se potrivește sau când ai restricții/preferințe clare.",
    tags: ["obiectiv", "preferințe", "buget", "restricții"],
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "mdi-calendar-heart", color: "success", title: "Alegi planul",
    text: "Planul stabilește direcția: balanced, weight loss, high protein, vegetarian sau low carb. Poți alege durata și prima zi de livrare.",
    action: "Intri la Planuri prestabilite, vezi detalii și alegi 1, 5 sau 7 zile.",
    recommendation: "Pentru rutină constantă, alege 5 sau 7 zile. Pentru test, începe cu 1 zi.",
    tags: ["1 zi", "5 zile", "7 zile", "detalii plan"],
    image: "https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "mdi-silverware-fork-knife", color: "warning", title: "Selectezi mesele",
    text: "Meniul afișează mesele concrete, cu preț, imagine, calorii, proteine, carbohidrați, fibre, ingrediente și alergeni.",
    action: "Filtrezi meniul, verifici valorile nutriționale și adaugi mesele dorite în coș.",
    recommendation: "Compară mesele după proteine, calorii și alergeni, nu doar după imagine.",
    tags: ["calorii", "macros", "alergeni", "preț"],
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "mdi-credit-card-check-outline", color: "info", title: "Finalizezi comanda",
    text: "Coșul calculează subtotalul, taxele, promoțiile și totalul. Checkout-ul folosește adrese salvate și poate trimite plata spre Stripe.",
    action: "Verifici coșul, alegi adresa, metoda de plată și plasezi comanda.",
    recommendation: "Dacă vrei aceeași comandă, folosește Comandă din nou din istoricul comenzilor.",
    tags: ["coș", "taxe", "Stripe", "comandă din nou"],
    image: "https://images.unsplash.com/photo-1601599963565-b7ba29c8e416?auto=format&fit=crop&w=1000&q=80",
  },
];

const usageModes = [
  { icon: "mdi-format-list-bulleted", title: "Știi deja ce vrei", text: "Intră direct în meniu și comandă mese individuale, fără să alegi un plan.", cta: "Deschide meniul", to: { name: "recipes" } },
  { icon: "mdi-calendar-edit", title: "Vrei control complet", text: "Construiește un plan personalizat, dă-i nume și salvează-l în profil.", cta: "Plan personalizat", to: { name: "plan" } },
  { icon: "mdi-receipt-text-outline", title: "Comanzi repetat", text: "Din Comenzile mele poți reface rapid o comandă anterioară.", cta: "Comenzile mele", to: { name: "orders" } },
];

const delivery = [
  { icon: "mdi-map-marker-outline", title: "Adrese", text: "Adresele pot fi salvate în cont și folosite automat la checkout." },
  { icon: "mdi-clock-outline", title: "Interval", text: "Planurile și comenzile pot include o preferință de interval pentru livrare." },
  { icon: "mdi-receipt-text-outline", title: "Document comandă", text: "Comenzile au sumar printabil cu produse, taxe, reduceri și total." },
  { icon: "mdi-refresh", title: "Comandă din nou", text: "Produsele dintr-o comandă anterioară pot fi adăugate din nou în coș." },
];
</script>

<style scoped>
.how-hero, .how-section { padding: clamp(26px, 4vw, 48px); border-radius: 34px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.045); }
.how-hero { background: radial-gradient(circle at right top, rgba(44,137,255,.18), transparent 28rem), rgba(255,255,255,.04); }
.how-title { font-size: clamp(2rem, 5vw, 4.4rem); font-weight: 950; line-height: .96; letter-spacing: -.06em; }
.how-subtitle, .section-text { color: rgba(255,255,255,.68); font-size: 1.05rem; }
.hero-image, .rounded-image, .step-image { border-radius: 28px; border: 1px solid rgba(255,255,255,.1); }
.section-heading { display:flex; align-items:end; justify-content:space-between; gap:18px; flex-wrap:wrap; }
.section-heading h2, .section-title { font-size: clamp(1.7rem, 3.5vw, 3rem); font-weight: 950; letter-spacing: -.045em; line-height: 1; }
.timeline-flow { display: grid; gap: 20px; }
.timeline-card { position: relative; display: grid; grid-template-columns: 54px 1fr; gap: 14px; }
.timeline-number { width: 54px; height: 54px; border-radius: 999px; display:flex; align-items:center; justify-content:center; background: rgba(var(--v-theme-primary), .16); color: rgb(var(--v-theme-primary)); font-weight: 950; font-size: 1.2rem; }
.timeline-content { padding: 18px; border-radius: 28px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.045); }
.step-title { font-size: clamp(1.45rem, 2.5vw, 2.4rem); line-height: 1; font-weight: 950; letter-spacing: -.035em; }
.mode-card { background: rgba(255,255,255,.055) !important; border: 1px solid rgba(255,255,255,.08); }
.how-delivery, .how-alternatives { background: radial-gradient(circle at left bottom, rgba(255,184,77,.14), transparent 28rem), rgba(255,255,255,.04); }
.how-coverage-map { padding: 0; overflow: hidden; background: transparent; border: 0; }
@media (max-width: 760px) { .timeline-card { grid-template-columns: 1fr; } .timeline-number { width: 42px; height: 42px; } }
</style>
