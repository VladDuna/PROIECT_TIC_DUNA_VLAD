<template>
  <div class="auth-bg">
    <v-container class="fill-height d-flex align-center justify-center">
      <v-card class="auth-card" elevation="10">
        <v-card-title class="text-h5 font-weight-bold">LOGIN</v-card-title>
        <v-card-subtitle>Intră în cont pentru a continua</v-card-subtitle>

        <v-card-text class="pt-6">
          <v-alert v-if="err" type="error" variant="tonal" class="mb-4">
            {{ err }}
          </v-alert>

          <v-form @submit.prevent="onSubmit" ref="formRef">
            <v-text-field
              v-model="email"
              label="Email"
              type="email"
              prepend-inner-icon="mdi-email"
              required
            />

            <v-text-field
              v-model="password"
              label="Parolă"
              :type="show ? 'text' : 'password'"
              prepend-inner-icon="mdi-lock"
              :append-inner-icon="show ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="show = !show"
              required
            />

            <v-btn type="submit" color="primary" variant="flat" block class="mt-2">
              LOGIN
            </v-btn>

            <div class="text-body-2 mt-4">
              Nu ai cont?
              <RouterLink to="/register">Înregistrare</RouterLink>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const email = ref("");
const password = ref("");
const show = ref(false);
const err = ref("");

async function onSubmit() {
  err.value = "";
  try {
    await auth.login(email.value, password.value);
    router.push({ name: "home" });
  } catch (e) {
    err.value = e?.message || "Login failed";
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
