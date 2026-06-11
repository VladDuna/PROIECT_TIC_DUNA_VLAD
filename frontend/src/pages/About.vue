<template>
  <div class="about-page">
    <section class="about-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="6">
          <div class="page-kicker mb-3"><v-icon icon="mdi-leaf" size="18" /> Despre CalenDiet</div>
          <h1 class="about-title mb-3">Alimentație sănătoasă, planificată flexibil în jurul stilului tău de viață.</h1>
          <p class="about-subtitle mb-5">
            CalenDiet combină meniuri individuale, planuri prestabilite, recomandări prin quiz și planuri personalizate într-un singur flux de comandă.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip color="primary" variant="tonal" label>Planuri flexibile</v-chip>
            <v-chip variant="tonal" label>Informații nutriționale</v-chip>
            <v-chip variant="tonal" label>Checkout complet</v-chip>
          </div>
        </v-col>
        <v-col cols="12" lg="6">
          <v-img class="hero-image" src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80" height="420" cover />
        </v-col>
      </v-row>
    </section>

    <section class="about-section mb-6">
      <div class="section-heading mb-5">
        <div>
          <div class="page-kicker mb-2"><v-icon icon="mdi-compass-outline" size="18" /> Valori</div>
          <h2>Ce urmărește CalenDiet</h2>
        </div>
      </div>
      <v-row dense>
        <v-col v-for="value in values" :key="value.title" cols="12" md="3">
          <v-card rounded="xl" class="value-card h-100" elevation="8">
            <v-card-text>
              <v-avatar :color="value.color" variant="tonal" size="50" class="mb-4"><v-icon :icon="value.icon" /></v-avatar>
              <div class="text-h6 font-weight-bold mb-2">{{ value.title }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ value.text }}</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <section class="about-section about-trust mb-6">
      <v-row align="center">
        <v-col cols="12" lg="5">
          <v-img class="rounded-image" src="https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=1100&q=80" height="400" cover />
        </v-col>
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-shield-check-outline" size="18" /> Transparență</div>
          <h2 class="section-title mb-3">Utilizatorul vede ce comandă înainte să plătească.</h2>
          <p class="section-text mb-4">
            O masă nu este prezentată doar prin fotografie. Fiecare card include date utile pentru decizie: calorii, macronutrienți, ingrediente, alergeni, preț și tipul mesei.
          </p>
          <v-row dense>
            <v-col v-for="item in transparency" :key="item.title" cols="12" sm="6">
              <v-card rounded="lg" variant="tonal" class="pa-3 h-100">
                <div class="font-weight-bold mb-1"><v-icon :icon="item.icon" class="mr-1" /> {{ item.title }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ item.text }}</div>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </section>

    <section class="about-section about-process mb-6">
      <v-row align="center">
        <v-col cols="12" md="5">
          <v-img class="rounded-image" src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=80" height="360" cover />
        </v-col>
        <v-col cols="12" md="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-package-variant-closed" size="18" /> Livrare și ambalare</div>
          <h2 class="section-title mb-3">Mese pregătite, ambalate și livrate pentru consum rapid.</h2>
          <p class="section-text mb-4">
            Aplicația urmărește un model simplu: utilizatorul alege ce mănâncă, verifică informațiile nutriționale, adaugă produsele în coș și finalizează comanda cu adresa preferată.
          </p>
          <v-row dense>
            <v-col v-for="item in deliveryItems" :key="item.title" cols="12" sm="6">
              <v-card rounded="lg" variant="tonal" class="pa-3 h-100">
                <div class="font-weight-bold mb-1"><v-icon :icon="item.icon" class="mr-1" /> {{ item.title }}</div>
                <div class="text-body-2 text-medium-emphasis">{{ item.text }}</div>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </section>
  </div>
</template>

<script setup>
const values = [
  { icon: "mdi-food-apple-outline", color: "success", title: "Transparență", text: "Fiecare masă afișează calorii, proteine, carbohidrați, fibre, ingrediente și alergeni." },
  { icon: "mdi-calendar-heart", color: "primary", title: "Flexibilitate", text: "Poți alege mese individuale, planuri prestabilite sau planuri personalizate." },
  { icon: "mdi-clock-fast", color: "warning", title: "Economie de timp", text: "Meniul și checkout-ul sunt gândite pentru comenzi rapide, repetabile și ușor de urmărit." },
  { icon: "mdi-account-group-outline", color: "info", title: "Stiluri diferite", text: "Aplicația susține obiective precum slăbit, menținere, high protein, vegetarian sau low carb." },
];

const transparency = [
  { icon: "mdi-label-outline", title: "Etichete clare", text: "Mesele sunt grupate după tip: mic dejun, prânz, cină sau gustare." },
  { icon: "mdi-chart-donut", title: "Valori nutriționale", text: "Caloriile și macronutrienții sunt afișați înainte ca produsul să ajungă în coș." },
  { icon: "mdi-alert-circle-outline", title: "Alergeni", text: "Lista de alergeni ajută utilizatorul să evite ingrediente nepotrivite." },
  { icon: "mdi-receipt-text-outline", title: "Costuri explicite", text: "Taxele, livrarea, reducerile și totalul sunt separate în coș și checkout." },
];

const deliveryItems = [
  { icon: "mdi-map-marker-radius-outline", title: "Zone de livrare", text: "București și zone selectate din Ilfov, cu adresă salvată în cont." },
  { icon: "mdi-clock-outline", title: "Program suport", text: "Luni–Duminică, 08:00–20:00." },
  { icon: "mdi-cash-multiple", title: "Costuri clare", text: "Subtotal, taxe, promoții și total afișate înainte de finalizare." },
  { icon: "mdi-recycle", title: "Ambalare responsabilă", text: "Ambalarea este tratată ca parte vizibilă a costului final al comenzii." },
];
</script>

<style scoped>
.about-hero, .about-section { padding: clamp(26px, 4vw, 48px); border-radius: 34px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.045); }
.about-hero { background: radial-gradient(circle at left top, rgba(93,214,137,.18), transparent 28rem), rgba(255,255,255,.04); }
.about-title { font-size: clamp(2rem, 5vw, 4.4rem); font-weight: 950; line-height: .96; letter-spacing: -.06em; }
.about-subtitle, .section-text { color: rgba(255,255,255,.68); font-size: 1.05rem; }
.hero-image, .rounded-image { border-radius: 28px; border: 1px solid rgba(255,255,255,.1); }
.section-heading { display:flex; align-items:end; justify-content:space-between; gap:18px; flex-wrap:wrap; }
.section-heading h2, .section-title { font-size: clamp(1.7rem, 3.5vw, 3rem); font-weight: 950; letter-spacing: -.045em; line-height: 1; }
.value-card { background: rgba(255,255,255,.055) !important; border: 1px solid rgba(255,255,255,.08); }
.about-process { background: radial-gradient(circle at right bottom, rgba(255,184,77,.14), transparent 28rem), rgba(255,255,255,.04); }
.about-trust { background: radial-gradient(circle at right top, rgba(44,137,255,.14), transparent 28rem), rgba(255,255,255,.04); }
</style>
