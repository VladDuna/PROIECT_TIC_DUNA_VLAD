<template>
  <v-card rounded="xl" elevation="8" class="newsletter-card">
    <div class="pa-4 pa-md-5">
      <div class="d-flex flex-wrap align-center justify-space-between ga-4">
        <div class="newsletter-copy">
          <div class="page-kicker mb-2">
            <v-icon icon="mdi-email-newsletter" size="18" />
            Newsletter CalenDiet
          </div>
          <div class="text-h5 font-weight-bold mb-2">Primește idei de mese și noutăți despre planuri.</div>
          <div class="text-body-2 text-medium-emphasis">
            Abonează-te pentru noutăți despre meniuri, planuri, reduceri și recomandări alimentare.
          </div>
        </div>

        <div class="newsletter-form">
          <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3">
            {{ error }}
          </v-alert>
          <v-alert v-if="success" type="success" variant="tonal" density="compact" class="mb-3">
            {{ success }}
          </v-alert>

          <div class="d-flex flex-column flex-sm-row ga-2">
            <v-text-field
              v-model="email"
              type="email"
              label="Email"
              variant="outlined"
              density="comfortable"
              hide-details
              prepend-inner-icon="mdi-email-outline"
            />
            <v-btn color="primary" variant="flat" size="large" :loading="loading" @click="submit">
              Abonează-mă
            </v-btn>
          </div>
          <div class="text-caption text-medium-emphasis mt-2">
            Poți modifica oricând preferințele din cont sau poți cere dezabonarea prin formularul de contact.
          </div>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { subscribeNewsletter } from "../services/newsletter.service";

const props = defineProps({
  source: {
    type: String,
    default: "home",
  },
});

const auth = useAuthStore();
const email = ref(auth.user?.email || "");
const loading = ref(false);
const error = ref("");
const success = ref("");

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

async function submit() {
  error.value = "";
  success.value = "";

  if (!isValidEmail(email.value)) {
    error.value = "Introdu un email valid.";
    return;
  }

  loading.value = true;
  try {
    await subscribeNewsletter({
      email: email.value,
      name: auth.user?.displayName || "",
      source: props.source,
      preferences: {
        mealDelivery: true,
        plans: true,
        offers: true,
      },
    });
    success.value = "Emailul a fost salvat în lista de newsletter.";
  } catch (e) {
    error.value = e?.message || "Nu s-a putut salva abonarea.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.newsletter-card {
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-primary), 0.24);
  background:
    radial-gradient(circle at 10% 10%, rgba(var(--v-theme-primary), 0.18), transparent 22rem),
    rgba(255, 255, 255, 0.05) !important;
}

.newsletter-copy {
  max-width: 560px;
}

.newsletter-form {
  flex: 1 1 360px;
  min-width: min(100%, 320px);
}
</style>
