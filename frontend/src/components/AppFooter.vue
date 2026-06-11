<template>
  <footer class="app-footer">
    <v-container fluid class="footer-container px-4 px-md-6 py-10 py-md-12">
      <div class="footer-cta mb-7">
        <div class="footer-cta__copy">
          <div class="footer-kicker mb-2">
            <img :src="calendietLogo" class="footer-kicker-logo" alt="CalenDiet" />
          </div>
          <h2 class="footer-title">Alimentație sănătoasă, planificată flexibil în jurul stilului tău de viață.</h2>
          <p class="footer-text mb-0">
            Comandă mese individuale, alege planuri prestabilite sau construiește un plan alimentar adaptat programului tău,
            cu informații clare despre calorii, ingrediente, alergeni, taxe și livrare.
          </p>
        </div>

        <div class="footer-newsletter">
          <div class="text-subtitle-1 font-weight-bold mb-1">Primește noutăți și oferte</div>
          <div class="text-caption text-medium-emphasis mb-3">
            Abonează-te pentru noutăți despre meniuri, planuri sezoniere, reduceri și recomandări alimentare.
          </div>

          <v-alert v-if="newsletterError" type="error" variant="tonal" density="compact" class="mb-3">
            {{ newsletterError }}
          </v-alert>
          <v-alert v-if="newsletterSuccess" type="success" variant="tonal" density="compact" class="mb-3">
            {{ newsletterSuccess }}
          </v-alert>

          <div class="d-flex flex-column flex-sm-row ga-2">
            <v-text-field
              v-model="newsletterEmail"
              type="email"
              label="Email"
              density="comfortable"
              variant="outlined"
              hide-details
              prepend-inner-icon="mdi-email-outline"
            />
            <v-btn color="primary" variant="flat" size="large" :loading="newsletterLoading" @click="submitNewsletter">
              Abonează-mă
            </v-btn>
          </div>
        </div>
      </div>

      <v-row class="footer-grid" dense>
        <v-col cols="12" md="4" lg="3">
          <div class="footer-brand mb-4">
            <img :src="calendietLogo" class="footer-logo-image" alt="CalenDiet" />
          </div>

          <p class="footer-text footer-brand-text">
            Platformă de livrare pentru mese personalizate, planuri alimentare flexibile și comenzi organizate în jurul obiectivelor tale nutriționale.
          </p>

          <div class="footer-badges">
            <v-chip size="small" variant="tonal" color="success" prepend-icon="mdi-leaf">Mese echilibrate</v-chip>
            <v-chip size="small" variant="tonal" color="primary" prepend-icon="mdi-credit-card-check-outline">Plată online</v-chip>
            <v-chip size="small" variant="tonal" color="warning" prepend-icon="mdi-truck-fast-outline">Livrare locală</v-chip>
          </div>
        </v-col>

        <v-col cols="6" sm="4" md="2">
          <div class="footer-heading">Navigare</div>
          <RouterLink class="footer-link" :to="{ name: 'recipes' }">Meniu</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'plans' }">Planuri prestabilite</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'planQuiz' }">Quiz recomandare</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'plan' }">Plan personalizat</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'howItWorks' }">Cum funcționează</RouterLink>
        </v-col>

        <v-col cols="6" sm="4" md="2">
          <div class="footer-heading">Cont</div>
          <RouterLink v-if="auth.isAuthenticated" class="footer-link" :to="{ name: 'profile' }">Profilul meu</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" class="footer-link" :to="{ name: 'addresses' }">Adrese livrare</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" class="footer-link" :to="{ name: 'orders' }">Comenzile mele</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" class="footer-link" :to="{ name: 'favorites' }">Mese favorite</RouterLink>
          <RouterLink v-if="!auth.isAuthenticated" class="footer-link" :to="{ name: 'login' }">Login</RouterLink>
          <RouterLink v-if="!auth.isAuthenticated" class="footer-link" :to="{ name: 'register' }">Înregistrare</RouterLink>
        </v-col>

        <v-col cols="6" sm="4" md="2">
          <div class="footer-heading">Informații</div>
          <RouterLink class="footer-link" :to="{ name: 'about' }">Despre CalenDiet</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'contact' }">Contact</RouterLink>
          <RouterLink class="footer-link" :to="{ name: 'cart' }">Coș</RouterLink>
          <RouterLink v-if="auth.isAuthenticated" class="footer-link" :to="{ name: 'orders' }">Documente comandă</RouterLink>
          <span class="footer-link footer-link--muted">Plăți online securizate</span>
        </v-col>

        <v-col cols="12" sm="8" md="4" lg="3">
          <div class="footer-heading">Livrare & suport</div>
          <div class="footer-info-line">
            <v-icon icon="mdi-map-marker-outline" size="17" /> București și zone limitrofe din Ilfov
          </div>
          <div class="footer-info-line">
            <v-icon icon="mdi-clock-outline" size="17" /> Luni–Duminică, 08:00–20:00
          </div>
          <div class="footer-info-line">
            <v-icon icon="mdi-email-outline" size="17" /> support@calendiet.ro
          </div>
          <div class="footer-info-line">
            <v-icon icon="mdi-phone-outline" size="17" /> +40 700 000 000
          </div>
        </v-col>
      </v-row>

      <div class="footer-trust-row mt-7">
        <div class="footer-trust-left">
          <a class="footer-trust-card" href="https://anpc.ro/" target="_blank" rel="noreferrer">
            <v-icon icon="mdi-shield-check-outline" size="24" />
            <span>
              <strong>ANPC</strong>
              <small>Protecția consumatorilor</small>
            </span>
          </a>

          <a class="footer-trust-card" href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer">
            <v-icon icon="mdi-scale-balance" size="24" />
            <span>
              <strong>SOL</strong>
              <small>Soluționarea online a litigiilor</small>
            </span>
          </a>

          <div class="footer-payment-card">
            <v-icon icon="mdi-credit-card-outline" size="24" />
            <span>
              <strong>Plăți securizate</strong>
              <small>Card online, numerar sau card la livrare</small>
            </span>
          </div>
        </div>

        <div class="footer-social footer-social--bottom" aria-label="Social media CalenDiet">
          <a class="footer-social-link" href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
            <v-icon icon="mdi-facebook" size="22" />
          </a>
          <a class="footer-social-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
            <v-icon icon="mdi-instagram" size="22" />
          </a>
          <a class="footer-social-link" href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok">
            <v-icon icon="mdi-music-note" size="22" />
          </a>
          <a class="footer-social-link" href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">
            <v-icon icon="mdi-youtube" size="22" />
          </a>
        </div>
      </div>

      <v-divider class="my-6 footer-divider" />

      <div class="footer-bottom">
        <div>
          © {{ currentYear }} CalenDiet. Toate drepturile rezervate.
        </div>
        <div class="footer-bottom__right">
          <span>Termeni și condiții</span>
          <span class="footer-separator">•</span>
          <span>Politica de confidențialitate</span>
          <span class="footer-separator">•</span>
          <span>Suport 08:00–20:00</span>
        </div>
      </div>
    </v-container>
  </footer>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { subscribeNewsletter } from "../services/newsletter.service";
import calendietLogo from "../assets/calendiet-logo.png";

const auth = useAuthStore();
const currentYear = new Date().getFullYear();
const newsletterEmail = ref(auth.user?.email || "");
const newsletterLoading = ref(false);
const newsletterError = ref("");
const newsletterSuccess = ref("");

const authEmail = computed(() => auth.user?.email || "");
watch(authEmail, (value) => {
  if (value && !newsletterEmail.value) {
    newsletterEmail.value = value;
  }
});

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

async function submitNewsletter() {
  newsletterError.value = "";
  newsletterSuccess.value = "";

  if (!isValidEmail(newsletterEmail.value)) {
    newsletterError.value = "Introdu un email valid.";
    return;
  }

  newsletterLoading.value = true;
  try {
    await subscribeNewsletter({
      email: newsletterEmail.value,
      name: auth.user?.displayName || "",
      source: "footer",
      preferences: {
        mealDelivery: true,
        plans: true,
        offers: true,
      },
    });
    newsletterSuccess.value = "Emailul a fost salvat în lista de newsletter.";
  } catch (error) {
    newsletterError.value = error?.message || "Nu s-a putut salva abonarea.";
  } finally {
    newsletterLoading.value = false;
  }
}
</script>

<style scoped>
.app-footer {
  position: relative;
  overflow: hidden;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background:
    radial-gradient(circle at 18% 0%, rgba(var(--v-theme-primary), 0.2), transparent 24rem),
    radial-gradient(circle at 88% 8%, rgba(255, 184, 77, 0.12), transparent 22rem),
    linear-gradient(180deg, rgba(10, 12, 10, 0.98), rgba(5, 6, 5, 0.98));
}

.footer-container {
  max-width: 1480px;
}

.footer-cta {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 24px;
  align-items: stretch;
  padding: 32px;
  border: 1px solid rgba(var(--v-theme-primary), 0.22);
  border-radius: 28px;
  background:
    linear-gradient(135deg, rgba(var(--v-theme-primary), 0.13), rgba(255, 255, 255, 0.04)),
    rgba(255, 255, 255, 0.035);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.24);
}

.footer-cta__copy,
.footer-newsletter {
  min-width: 0;
}

.footer-newsletter {
  align-self: center;
  padding: 18px;
  border-radius: 22px;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-kicker {
  display: inline-flex;
  align-items: center;
}

.footer-kicker-logo {
  display: block;
  width: auto;
  height: 58px;
  max-width: 128px;
  object-fit: contain;
  filter: brightness(1.15) saturate(1.08) drop-shadow(0 0 14px rgba(31, 143, 255, 0.16));
}

.footer-title {
  max-width: 780px;
  font-size: clamp(1.8rem, 3vw, 2.7rem);
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin-bottom: 14px;
}

.footer-text {
  color: rgba(255, 255, 255, 0.68);
  line-height: 1.65;
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  line-height: 1.1;
}

.footer-logo-image {
  display: block;
  width: auto;
  height: 82px;
  max-width: 150px;
  object-fit: contain;
  filter: brightness(1.16) saturate(1.08) drop-shadow(0 0 16px rgba(31, 143, 255, 0.18));
}

.footer-brand-text {
  max-width: 360px;
}

.footer-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.footer-heading {
  margin-bottom: 14px;
  color: rgba(255, 255, 255, 0.92);
  font-weight: 850;
  letter-spacing: 0.02em;
}

.footer-heading--small {
  font-size: 0.95rem;
  margin-bottom: 8px;
}

.footer-link {
  display: block;
  width: fit-content;
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  font-size: 1rem;
  transition: color 0.18s ease, transform 0.18s ease;
}

.footer-link:hover {
  color: rgb(var(--v-theme-primary));
  transform: translateX(2px);
}

.footer-link--muted:hover {
  color: rgba(255, 255, 255, 0.65);
  transform: none;
}

.footer-info-line {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.68);
  font-size: 1rem;
  line-height: 1.45;
}

.footer-info-line .v-icon {
  margin-top: 2px;
  color: rgb(var(--v-theme-primary));
}

.footer-social-links,
.footer-social {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.footer-social--bottom {
  justify-content: flex-end;
  align-items: center;
  margin-left: auto;
}

.footer-social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  color: rgba(255, 255, 255, 0.86);
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.footer-social-link:hover {
  transform: translateY(-2px);
  color: rgb(var(--v-theme-primary));
  border-color: rgba(var(--v-theme-primary), 0.45);
  background: rgba(var(--v-theme-primary), 0.12);
}

.footer-trust-row {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  align-items: center;
  flex-wrap: wrap;
}

.footer-trust-left {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: stretch;
}

.footer-trust-card,
.footer-payment-card {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 12px 16px;
  border-radius: 18px;
  color: rgba(255, 255, 255, 0.82);
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.055);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.16);
}

.footer-trust-card {
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

.footer-trust-card:hover {
  transform: translateY(-2px);
  border-color: rgba(var(--v-theme-primary), 0.4);
  background: rgba(var(--v-theme-primary), 0.12);
}

.footer-trust-card .v-icon,
.footer-payment-card .v-icon {
  color: rgb(var(--v-theme-primary));
}

.footer-trust-card span,
.footer-payment-card span {
  display: grid;
  gap: 2px;
}

.footer-trust-card strong,
.footer-payment-card strong {
  line-height: 1;
}

.footer-trust-card small,
.footer-payment-card small {
  color: rgba(255, 255, 255, 0.58);
  font-size: 0.8rem;
}

.footer-divider {
  opacity: 0.5;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  color: rgba(255, 255, 255, 0.52);
  font-size: 0.94rem;
}

.footer-bottom__right {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.footer-separator {
  color: rgba(255, 255, 255, 0.3);
}

@media (max-width: 960px) {
  .footer-cta {
    grid-template-columns: 1fr;
    padding: 22px;
  }
}

@media (max-width: 600px) {
  .app-footer {
    margin-top: 24px;
  }

  .footer-cta {
    border-radius: 22px;
  }

  .footer-newsletter {
    padding: 14px;
  }

  .footer-trust-left,
  .footer-social--bottom {
    width: 100%;
    justify-content: flex-start;
  }

  .footer-trust-card,
  .footer-payment-card {
    width: 100%;
  }
}
</style>
