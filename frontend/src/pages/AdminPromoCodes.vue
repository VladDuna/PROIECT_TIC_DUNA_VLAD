<template>
  <div class="admin-promo-page mx-auto">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Promoții și coduri reducere</div>
        <div class="text-medium-emphasis">
          Gestionează coduri procentuale, reduceri fixe și livrare gratuită pentru checkout.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :to="{ name: 'admin' }">Înapoi la Admin</v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="loading" @click="loadCodes">Reîncarcă</v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" @click="openCreate">Cod nou</v-btn>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">{{ success }}</v-alert>

    <v-row class="mb-4">
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ codes.length }}</div>
          <div class="font-weight-medium">Coduri totale</div>
          <div class="text-body-2 text-medium-emphasis">Documente din promoCodes.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ activeCount }}</div>
          <div class="font-weight-medium">Active</div>
          <div class="text-body-2 text-medium-emphasis">Pot fi folosite în checkout.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ totalUses }}</div>
          <div class="font-weight-medium">Utilizări totale</div>
          <div class="text-body-2 text-medium-emphasis">Crește automat la comandă.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ freeDeliveryCount }}</div>
          <div class="font-weight-medium">Livrare gratuită</div>
          <div class="text-body-2 text-medium-emphasis">Coduri tip FREE_DELIVERY.</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl" elevation="8" class="mb-4">
      <div class="pa-4">
        <v-row align="center">
          <v-col cols="12" md="8">
            <v-text-field v-model="search" label="Caută cod, descriere, tip" prepend-inner-icon="mdi-magnify" variant="outlined" density="compact" hide-details />
          </v-col>
          <v-col cols="12" md="4">
            <v-select v-model="activeFilter" :items="activeFilterItems" label="Status" variant="outlined" density="compact" hide-details />
          </v-col>
        </v-row>
      </div>
    </v-card>

    <v-data-table :items="filteredCodes" :headers="headers" :loading="loading" item-key="id" density="comfortable" :items-per-page="10">
      <template #item.code="{ item }">
        <div>
          <v-chip label color="primary" variant="tonal" prepend-icon="mdi-ticket-percent-outline">
            {{ item.code || item.id }}
          </v-chip>
          <div class="text-caption text-medium-emphasis mt-1">{{ item.description || 'Fără descriere' }}</div>
        </div>
      </template>

      <template #item.type="{ item }">
        <v-chip label size="small" :color="typeMeta(item.type).color" variant="tonal">
          {{ typeMeta(item.type).label }}
        </v-chip>
      </template>

      <template #item.value="{ item }">
        {{ valueLabel(item) }}
      </template>

      <template #item.active="{ item }">
        <v-chip label size="small" :color="item.active === false ? 'warning' : 'success'" variant="tonal">
          {{ item.active === false ? 'Inactiv' : 'Activ' }}
        </v-chip>
      </template>

      <template #item.usage="{ item }">
        {{ Number(item.usedCount || 0) }}<template v-if="Number(item.maxUses || 0) > 0"> / {{ item.maxUses }}</template>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-1">
          <v-btn size="small" variant="text" @click="openEdit(item)">Editează</v-btn>
          <v-btn size="small" variant="text" :color="item.active === false ? 'success' : 'warning'" @click="toggleActive(item)">
            {{ item.active === false ? 'Activează' : 'Dezactivează' }}
          </v-btn>
        </div>
      </template>

      <template #no-data>
        <div class="pa-8 text-center">
          <v-icon icon="mdi-ticket-percent-outline" size="52" class="mb-2" />
          <div class="text-h6 font-weight-bold">Nu există coduri promoționale</div>
          <div class="text-body-2 text-medium-emphasis mb-3">Creează un cod pentru checkout, de exemplu CALENDIET10.</div>
          <v-btn color="primary" variant="flat" @click="openCreate">Creează cod</v-btn>
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="760">
      <v-card rounded="xl">
        <v-card-title class="font-weight-bold">{{ editingCode ? 'Editează cod promo' : 'Cod promo nou' }}</v-card-title>
        <v-card-text>
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">{{ formError }}</v-alert>

          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.code" label="Cod *" variant="outlined" :disabled="Boolean(editingCode)" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="form.type" :items="typeItems" label="Tip reducere" variant="outlined" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.value" type="number" :label="valueInputLabel" variant="outlined" :disabled="form.type === 'FREE_DELIVERY'" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.minSubtotal" type="number" label="Subtotal minim" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.maxUses" type="number" label="Utilizări maxime (0 = nelimitat)" variant="outlined" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.expiresAt" type="date" label="Expiră la" variant="outlined" />
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="form.description" label="Descriere afișată utilizatorului" variant="outlined" />
            </v-col>
            <v-col cols="12">
              <v-switch v-model="form.active" label="Cod activ" color="primary" hide-details />
            </v-col>
          </v-row>

          <v-alert type="info" variant="tonal" density="compact">
            Exemple: CALENDIET10 = 10%, WELCOME20 = 20 lei reducere, FREEDELIVERY = livrare gratuită.
          </v-alert>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Renunță</v-btn>
          <v-btn color="primary" variant="flat" :loading="saving" @click="saveCode">Salvează</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { createPromoCode, listAdminPromoCodes, updatePromoCode } from "../services/promoCodes.service";

const codes = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const success = ref("");
const search = ref("");
const activeFilter = ref("ALL");
const dialog = ref(false);
const editingCode = ref("");
const formError = ref("");

const typeItems = [
  { title: "Procent", value: "PERCENT" },
  { title: "Sumă fixă", value: "FIXED" },
  { title: "Livrare gratuită", value: "FREE_DELIVERY" },
];

const activeFilterItems = [
  { title: "Toate", value: "ALL" },
  { title: "Active", value: "ACTIVE" },
  { title: "Inactive", value: "INACTIVE" },
];

const headers = [
  { title: "Cod", key: "code" },
  { title: "Tip", key: "type" },
  { title: "Valoare", key: "value" },
  { title: "Subtotal min.", key: "minSubtotal" },
  { title: "Utilizări", key: "usage" },
  { title: "Status", key: "active" },
  { title: "Acțiuni", key: "actions", sortable: false, align: "end" },
];

const emptyForm = () => ({
  code: "CALENDIET10",
  type: "PERCENT",
  value: 10,
  description: "Reducere pentru comenzile CalenDiet.",
  active: true,
  minSubtotal: 0,
  maxUses: 0,
  expiresAt: "",
});

const form = reactive(emptyForm());

const activeCount = computed(() => codes.value.filter((code) => code.active !== false).length);
const totalUses = computed(() => codes.value.reduce((sum, code) => sum + Number(code.usedCount || 0), 0));
const freeDeliveryCount = computed(() => codes.value.filter((code) => code.type === "FREE_DELIVERY").length);
const valueInputLabel = computed(() => form.type === "PERCENT" ? "Valoare (%)" : form.type === "FIXED" ? "Valoare (lei)" : "Valoare");

const filteredCodes = computed(() => {
  const q = search.value.trim().toLowerCase();
  return codes.value.filter((code) => {
    const activeOk =
      activeFilter.value === "ALL" ||
      (activeFilter.value === "ACTIVE" && code.active !== false) ||
      (activeFilter.value === "INACTIVE" && code.active === false);

    const text = [code.code, code.id, code.type, code.description].filter(Boolean).join(" ").toLowerCase();
    return activeOk && (!q || text.includes(q));
  });
});

watch(() => form.type, (type) => {
  if (type === "FREE_DELIVERY") form.value = 0;
});

function typeMeta(type) {
  const normalized = String(type || "PERCENT").toUpperCase();
  if (normalized === "FIXED") return { label: "Sumă fixă", color: "info" };
  if (normalized === "FREE_DELIVERY") return { label: "Livrare gratuită", color: "success" };
  return { label: "Procent", color: "primary" };
}

function valueLabel(item) {
  if (item.type === "FREE_DELIVERY") return "Livrare gratuită";
  if (item.type === "FIXED") return `${Number(item.value || 0).toFixed(2)} lei`;
  return `${Number(item.value || 0).toFixed(0)}%`;
}

function resetForm() {
  Object.assign(form, emptyForm());
  formError.value = "";
}

function openCreate() {
  editingCode.value = "";
  resetForm();
  dialog.value = true;
}

function openEdit(item) {
  editingCode.value = item.code || item.id;
  Object.assign(form, {
    ...emptyForm(),
    ...item,
    code: item.code || item.id,
    expiresAt: typeof item.expiresAt === "string" ? item.expiresAt : "",
  });
  formError.value = "";
  dialog.value = true;
}

function validateForm() {
  if (!form.code || form.code.trim().length < 3) return "Codul trebuie să aibă minimum 3 caractere.";
  if (form.type === "PERCENT" && (Number(form.value) <= 0 || Number(form.value) > 100)) return "Reducerea procentuală trebuie să fie între 1 și 100.";
  if (form.type === "FIXED" && Number(form.value) <= 0) return "Reducerea fixă trebuie să fie mai mare decât 0.";
  return "";
}

function payload() {
  return {
    code: form.code.trim().toUpperCase().replace(/\s+/g, ""),
    type: form.type,
    value: form.type === "FREE_DELIVERY" ? 0 : Number(form.value || 0),
    description: form.description.trim(),
    active: Boolean(form.active),
    minSubtotal: Number(form.minSubtotal || 0),
    maxUses: Number(form.maxUses || 0),
    expiresAt: form.expiresAt || "",
  };
}

async function loadCodes() {
  loading.value = true;
  error.value = "";
  try {
    codes.value = await listAdminPromoCodes();
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca promoțiile.";
  } finally {
    loading.value = false;
  }
}

async function saveCode() {
  formError.value = validateForm();
  if (formError.value) return;

  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    if (editingCode.value) await updatePromoCode(editingCode.value, payload());
    else await createPromoCode(payload());

    dialog.value = false;
    success.value = "Codul promoțional a fost salvat.";
    await loadCodes();
  } catch (e) {
    formError.value = e?.message || "Nu s-a putut salva codul promoțional.";
  } finally {
    saving.value = false;
  }
}

async function toggleActive(item) {
  try {
    await updatePromoCode(item.code || item.id, { ...item, active: item.active === false });
    await loadCodes();
  } catch (e) {
    error.value = e?.message || "Nu s-a putut actualiza codul.";
  }
}

onMounted(loadCodes);
</script>

<style scoped>
.admin-promo-page {
  max-width: 1240px;
}
</style>
