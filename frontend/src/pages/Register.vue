<template>
  <div class="auth-bg">
    <v-container class="fill-height d-flex align-center justify-center">
      <v-card class="auth-card" elevation="10">
        <v-card-title class="text-h5 font-weight-bold">Înregistrare</v-card-title>
        <v-card-subtitle>Creează un cont nou</v-card-subtitle>

        <v-card-text class="pt-6">
          <v-alert v-if="err" type="error" variant="tonal" class="mb-4">
            {{ err }}
          </v-alert>

          <v-form v-model="formValid" @submit.prevent="onSubmit">
            <v-text-field
              v-model.trim="email"
              label="Email"
              type="email"
              prepend-inner-icon="mdi-email"
              :rules="emailRules"
              autocomplete="email"
              required
            />

            <v-text-field
              v-model="password"
              label="Parolă"
              :type="show ? 'text' : 'password'"
              prepend-inner-icon="mdi-lock"
              :append-inner-icon="show ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="show = !show"
              :rules="passwordRules"
              autocomplete="new-password"
              required
            />

            <v-text-field
              v-model="confirmPassword"
              label="Confirmă parola"
              :type="showConfirm ? 'text' : 'password'"
              prepend-inner-icon="mdi-lock-check"
              :append-inner-icon="showConfirm ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showConfirm = !showConfirm"
              :rules="confirmRules"
              autocomplete="new-password"
              required
            />

            <div class="text-caption mt-2" style="opacity: 0.85">
              Parola trebuie să aibă minim 8 caractere și să includă: literă mare, literă mică, cifră și caracter special.
            </div>

            <v-btn
              type="submit"
              color="primary"
              variant="flat"
              block
              class="mt-4"
              :loading="submitting"
              :disabled="!formValid || submitting"
            >
              Creează cont
            </v-btn>

            <div class="text-body-2 mt-4">
              Ai deja cont?
              <RouterLink to="/login">Login</RouterLink>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-container>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const email = ref("");
const password = ref("");
const confirmPassword = ref("");

const show = ref(false);
const showConfirm = ref(false);

const err = ref("");
const submitting = ref(false);
const formValid = ref(false);

// Regex „bun pentru aplicații”: verifică ceva@ceva.domeniu
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Cerințe parolă (poți slăbi/întări după nevoie)
const minLen = 8;
const hasUpper = (s) => /[A-Z]/.test(s);
const hasLower = (s) => /[a-z]/.test(s);
const hasDigit = (s) => /\d/.test(s);
const hasSpecial = (s) => /[^A-Za-z0-9]/.test(s);

const emailRules = [
  (v) => !!v || "Emailul este obligatoriu.",
  (v) => emailRegex.test(v || "") || "Email invalid. Exemplu: nume@domeniu.com",
];

const passwordRules = [
  (v) => !!v || "Parola este obligatorie.",
  (v) => (v || "").length >= minLen || `Parola trebuie să aibă minim ${minLen} caractere.`,
  (v) => hasUpper(v || "") || "Parola trebuie să conțină cel puțin o literă mare (A-Z).",
  (v) => hasLower(v || "") || "Parola trebuie să conțină cel puțin o literă mică (a-z).",
  (v) => hasDigit(v || "") || "Parola trebuie să conțină cel puțin o cifră (0-9).",
  (v) => hasSpecial(v || "") || "Parola trebuie să conțină cel puțin un caracter special (ex: !@#).",
];

const confirmRules = computed(() => [
  (v) => !!v || "Confirmarea parolei este obligatorie.",
  (v) => v === password.value || "Parolele nu coincid.",
]);

function mapFirebaseError(e) {
  const code = e?.code || "";
  if (code === "auth/email-already-in-use") return "Există deja un cont cu acest email.";
  if (code === "auth/invalid-email") return "Email invalid.";
  if (code === "auth/weak-password") return "Parolă prea slabă (minim 6). Alege una mai puternică.";
  if (code === "auth/network-request-failed") return "Eroare de rețea. Verifică internetul și încearcă din nou.";
  return e?.message || "Înregistrare eșuată.";
}

async function onSubmit() {
  err.value = "";

  const emailVal = email.value.trim();

  // VALIDARE HARD EMAIL (nu doar rules)
  if (!emailRegex.test(emailVal)) {
    err.value = "Email invalid. Format corect: nume@domeniu.com";
    return;
  }

  // VALIDARE HARD PAROLĂ
  if (password.value !== confirmPassword.value) {
    err.value = "Parolele nu coincid.";
    return;
  }

  submitting.value = true;
  try {
    await auth.register(emailVal, password.value);
    router.push({ name: "home" });
  } catch (e) {
    err.value = mapFirebaseError(e);
  } finally {
    submitting.value = false;
  }
}

</script>

<style scoped>
.auth-bg {
  min-height: calc(100vh - 64px);
  background:
    radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08), transparent 35%),
    radial-gradient(circle at 80% 10%, rgba(255,255,255,0.06), transparent 40%),
    linear-gradient(135deg, rgba(20,20,20,0.9), rgba(10,10,10,0.9));
}
.auth-card {
  width: 100%;
  max-width: 420px;
  border-radius: 16px;
}
</style>
