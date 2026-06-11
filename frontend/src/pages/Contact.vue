<template>
  <div class="contact-page">
    <section class="contact-hero mb-6">
      <v-row align="center">
        <v-col cols="12" lg="7">
          <div class="page-kicker mb-3"><v-icon icon="mdi-headset" size="18" /> Suport CalenDiet</div>
          <h1 class="contact-title mb-3">Contact și suport</h1>
          <p class="contact-subtitle mb-5">
            Ai nevoie de ajutor cu o comandă, o adresă de livrare sau alegerea unui plan? Trimite-ne un mesaj și echipa de suport îți răspunde în intervalul de lucru.
          </p>
          <div class="d-flex flex-wrap ga-2">
            <v-chip prepend-icon="mdi-clock-outline" color="primary" variant="tonal" label>08:00–20:00 · Luni–Duminică</v-chip>
            <v-chip prepend-icon="mdi-truck-delivery-outline" variant="tonal" label>Livrare București / Ilfov</v-chip>
            <v-chip prepend-icon="mdi-credit-card-check-outline" variant="tonal" label>Plată online sau la livrare</v-chip>
          </div>
        </v-col>
        <v-col cols="12" lg="5">
          <v-row dense>
            <v-col v-for="card in supportCards" :key="card.title" cols="12" sm="6">
              <v-card rounded="xl" class="support-card h-100" elevation="8">
                <v-card-text>
                  <v-avatar :color="card.color" variant="tonal" class="mb-3"><v-icon :icon="card.icon" /></v-avatar>
                  <div class="font-weight-bold mb-1">{{ card.title }}</div>
                  <div class="text-body-2 text-medium-emphasis">{{ card.text }}</div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </section>

    <v-row>
      <v-col cols="12" md="4">
        <v-card rounded="xl" elevation="8" class="h-100 contact-card">
          <v-card-title class="text-h5 font-weight-bold">Informații contact</v-card-title>
          <v-card-text>
            <div class="contact-line">
              <v-icon icon="mdi-email-outline" color="primary" />
              <div><div class="font-weight-bold">Email suport</div><div class="text-body-2 text-medium-emphasis">support@calendiet.ro</div></div>
            </div>
            <div class="contact-line">
              <v-icon icon="mdi-phone-outline" color="primary" />
              <div><div class="font-weight-bold">Telefon</div><div class="text-body-2 text-medium-emphasis">+40 700 000 000</div></div>
            </div>
            <div class="contact-line">
              <v-icon icon="mdi-clock-outline" color="primary" />
              <div><div class="font-weight-bold">Program suport</div><div class="text-body-2 text-medium-emphasis">Luni–Duminică, 08:00–20:00</div></div>
            </div>
            <div class="contact-line">
              <v-icon icon="mdi-map-marker-outline" color="primary" />
              <div><div class="font-weight-bold">Zonă livrare</div><div class="text-body-2 text-medium-emphasis">București și zone selectate din Ilfov</div></div>
            </div>
            <v-divider class="my-4" />
            <v-list density="comfortable" bg-color="transparent">
              <v-list-item v-for="item in infoItems" :key="item.title" :prepend-icon="item.icon" :title="item.title" :subtitle="item.description" />
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="8">
        <v-card rounded="xl" elevation="8" class="contact-card">
          <v-card-title class="text-h5 font-weight-bold">Formular de contact</v-card-title>
          <v-card-subtitle>Mesajul ajunge în panoul de administrare și poate fi urmărit de echipa CalenDiet.</v-card-subtitle>
          <v-card-text>
            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
            <v-alert v-if="successMessage" type="success" variant="tonal" class="mb-4">{{ successMessage }}</v-alert>

            <v-form ref="formRef" v-model="isFormValid" @submit.prevent="submitContactForm">
              <v-row>
                <v-col cols="12" md="6"><v-text-field v-model="form.name" label="Nume" variant="outlined" :rules="nameRules" /></v-col>
                <v-col cols="12" md="6"><v-text-field v-model="form.email" label="Email" variant="outlined" :rules="emailRules" /></v-col>
                <v-col cols="12"><v-select v-model="form.reason" :items="reasonOptions" label="Motiv contact" variant="outlined" :rules="requiredRules" /></v-col>
                <v-col cols="12"><v-textarea v-model="form.message" label="Mesaj" variant="outlined" rows="6" counter="1500" :rules="messageRules" /></v-col>
              </v-row>
              <div class="d-flex flex-wrap align-center ga-3">
                <v-btn type="submit" color="primary" variant="flat" prepend-icon="mdi-send-outline" :loading="submitting">Trimite mesaj</v-btn>
                <v-btn variant="tonal" prepend-icon="mdi-receipt-text-outline" :to="{ name: 'orders' }">Vezi comenzile mele</v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { useAuthStore } from "../stores/auth";
import { createContactMessage } from "../services/contactMessages.service";

const auth = useAuthStore();
const formRef = ref(null);
const isFormValid = ref(false);
const submitting = ref(false);
const error = ref("");
const successMessage = ref("");

const form = reactive({ name: "", email: "", reason: "Întrebare despre comandă", message: "" });
const reasonOptions = ["Întrebare despre comandă", "Întrebare despre planuri", "Problemă tehnică", "Sugestie pentru aplicație", "Cerere legată de livrare"];
const requiredRules = [(value) => !!value || "Câmp obligatoriu"];
const nameRules = [...requiredRules, (value) => String(value || "").trim().length >= 2 || "Numele trebuie să aibă minim 2 caractere"];
const emailRules = [...requiredRules, (value) => /.+@.+\..+/.test(value) || "Email invalid"];
const messageRules = [...requiredRules, (value) => String(value || "").trim().length >= 10 || "Mesajul trebuie să aibă minim 10 caractere", (value) => String(value || "").trim().length <= 1500 || "Mesajul este prea lung"];

const supportCards = [
  { icon: "mdi-chat-question-outline", color: "primary", title: "Suport comenzi", text: "Întrebări despre status, livrare, modificări și reordonare." },
  { icon: "mdi-calendar-heart", color: "success", title: "Suport planuri", text: "Ajutor pentru alegerea planului potrivit sau configurarea unui plan personalizat." },
  { icon: "mdi-map-marker-radius-outline", color: "warning", title: "Adrese livrare", text: "Gestionare adrese, observații pentru curier și interval preferat." },
  { icon: "mdi-credit-card-outline", color: "info", title: "Plăți", text: "Comenzi cu plată online Stripe sau metode de plată la livrare." },
];

const infoItems = [
  { icon: "mdi-clock-outline", title: "Program suport", description: "Luni–Duminică, 08:00–20:00." },
  { icon: "mdi-truck-delivery-outline", title: "Livrare", description: "Livrarea folosește adresa salvată și data aleasă în checkout." },
  { icon: "mdi-credit-card-outline", title: "Plată", description: "Poți folosi Stripe sau metode de plată la livrare, în funcție de comandă." },
  { icon: "mdi-shield-check-outline", title: "Administrare", description: "Mesajele sunt urmărite și gestionate din zona Admin." },
];

function resetForm() { form.name = ""; form.email = auth.user?.email || ""; form.reason = "Întrebare despre comandă"; form.message = ""; formRef.value?.resetValidation(); }
async function submitContactForm() {
  error.value = ""; successMessage.value = "";
  const validation = await formRef.value?.validate();
  if (!validation?.valid) return;
  submitting.value = true;
  try {
    await createContactMessage({ ...form });
    successMessage.value = "Mesajul a fost trimis. Îți vom răspunde în intervalul de suport.";
    resetForm();
  } catch (e) { error.value = e?.message || "Mesajul nu a putut fi trimis."; }
  finally { submitting.value = false; }
}

onMounted(() => { form.email = auth.user?.email || ""; form.name = auth.user?.displayName || ""; });
</script>

<style scoped>
.contact-hero { padding: clamp(28px, 4vw, 52px); border-radius: 34px; background: radial-gradient(circle at 85% 20%, rgba(44, 137, 255, .18), transparent 26rem), linear-gradient(135deg, rgba(18, 43, 31, .9), rgba(12, 13, 12, .94)); border: 1px solid rgba(255,255,255,.08); }
.contact-title { font-size: clamp(2.2rem, 5vw, 4.3rem); font-weight: 950; letter-spacing: -0.06em; line-height: .96; }
.contact-subtitle { color: rgba(255,255,255,.68); font-size: 1.06rem; max-width: 760px; }
.support-card, .contact-card { background: rgba(255,255,255,.052) !important; border: 1px solid rgba(255,255,255,.08); }
.contact-line { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 18px; }
</style>
