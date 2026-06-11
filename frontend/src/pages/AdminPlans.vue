<template>
  <div class="mx-auto admin-plans-page">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Administrare planuri</div>
        <div class="text-medium-emphasis">
          Planuri alimentare salvate în Firestore și afișate în pagina Planuri.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :to="{ name: 'admin' }">
          Înapoi la Admin
        </v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="loading" @click="loadPlans">
          Reîncarcă
        </v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" @click="openCreate">
          Plan nou
        </v-btn>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">
      {{ success }}
    </v-alert>

    <v-row class="mb-4">
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ plans.length }}</div>
          <div class="font-weight-medium">Planuri totale</div>
          <div class="text-body-2 text-medium-emphasis">Documente din colecția mealPlans.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ activeCount }}</div>
          <div class="font-weight-medium">Active</div>
          <div class="text-body-2 text-medium-emphasis">Vizibile pentru utilizatori.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ averagePrice }}</div>
          <div class="font-weight-medium">Preț mediu/zi</div>
          <div class="text-body-2 text-medium-emphasis">Calculat din planurile active.</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="3">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ averageCalories }}</div>
          <div class="font-weight-medium">Kcal medii/zi</div>
          <div class="text-body-2 text-medium-emphasis">Orientativ pentru catalog.</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl" elevation="8" class="mb-4">
      <div class="pa-4">
        <v-row align="center">
          <v-col cols="12" md="8">
            <v-text-field
              v-model="search"
              label="Caută plan după nume, obiectiv, taguri"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-select
              v-model="activeFilter"
              :items="activeFilterItems"
              label="Vizibilitate"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
        </v-row>
      </div>
    </v-card>

    <v-data-table
      :items="filteredPlans"
      :headers="headers"
      :loading="loading"
      item-key="id"
      density="comfortable"
      :items-per-page="10"
    >
      <template #item.name="{ item }">
        <div class="d-flex align-center ga-3">
          <v-avatar rounded="lg" size="48" :image="item.imageUrl || undefined" color="primary" variant="tonal">
            <v-icon v-if="!item.imageUrl" icon="mdi-calendar-heart" />
          </v-avatar>
          <div>
            <div class="font-weight-bold">{{ item.name }}</div>
            <div class="text-caption text-medium-emphasis">{{ item.goal || 'fără obiectiv' }}</div>
          </div>
        </div>
      </template>

      <template #item.estimatedPricePerDay="{ item }">
        {{ formatMoney(item.estimatedPricePerDay) }}
      </template>

      <template #item.active="{ item }">
        <v-chip label size="small" :color="item.active === false ? 'warning' : 'success'" variant="tonal">
          {{ item.active === false ? 'Inactiv' : 'Activ' }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-1">
          <v-btn size="small" variant="text" :to="{ name: 'planDetails', params: { id: item.id } }">Vezi</v-btn>
          <v-btn size="small" variant="text" @click="openEdit(item)">Editează</v-btn>
          <v-btn size="small" variant="text" :color="item.active === false ? 'success' : 'warning'" @click="toggleActive(item)">
            {{ item.active === false ? 'Activează' : 'Dezactivează' }}
          </v-btn>
        </div>
      </template>

      <template #no-data>
        <div class="pa-8 text-center">
          <v-icon icon="mdi-calendar-remove-outline" size="52" class="mb-2" />
          <div class="text-h6 font-weight-bold">Nu există planuri</div>
          <div class="text-body-2 text-medium-emphasis mb-3">
            Rulează seed-ul CalenDiet sau creează un plan manual.
          </div>
          <v-btn color="primary" variant="flat" @click="openCreate">Creează plan</v-btn>
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="980">
      <v-card rounded="xl">
        <v-card-title class="font-weight-bold">
          {{ editingId ? 'Editează plan' : 'Plan nou' }}
        </v-card-title>
        <v-card-text>
          <v-alert v-if="formError" type="error" variant="tonal" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-row>
            <v-col cols="12" md="7">
              <v-text-field v-model="form.name" label="Nume plan *" variant="outlined" density="compact" />
              <v-textarea v-model="form.description" label="Descriere *" rows="3" variant="outlined" density="compact" />
              <v-text-field v-model="form.goal" label="Obiectiv *" variant="outlined" density="compact" />
              <v-text-field v-model="form.imageUrl" label="URL imagine" variant="outlined" density="compact" />
            </v-col>
            <v-col cols="12" md="5">
              <v-text-field v-model.number="form.estimatedCalories" type="number" label="Kcal estimate/zi" variant="outlined" density="compact" />
              <v-text-field v-model.number="form.mealsPerDay" type="number" label="Mese/zi" variant="outlined" density="compact" />
              <v-text-field v-model.number="form.estimatedPricePerDay" type="number" label="Preț/zi" variant="outlined" density="compact" />
              <v-text-field v-model.number="form.sortOrder" type="number" label="Ordine afișare" variant="outlined" density="compact" />
              <v-switch v-model="form.active" label="Plan activ" color="primary" hide-details />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <v-row>
            <v-col cols="12" md="4">
              <v-textarea v-model="form.examplesText" label="Exemple mese (una pe rând)" rows="5" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-textarea v-model="form.benefitsText" label="Beneficii (unul pe rând)" rows="5" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-textarea v-model="form.tagsText" label="Taguri (unul pe rând)" rows="5" variant="outlined" />
            </v-col>
          </v-row>

          <div class="font-weight-bold mb-2">Opțiuni preț</div>
          <v-row dense>
            <v-col v-for="option in form.priceOptions" :key="option.days" cols="12" md="4">
              <v-card variant="tonal" rounded="lg" class="pa-3">
                <v-text-field v-model.number="option.days" type="number" label="Zile" variant="outlined" density="compact" />
                <v-text-field v-model.number="option.price" type="number" label="Preț total" variant="outlined" density="compact" />
                <v-text-field v-model="option.label" label="Etichetă" variant="outlined" density="compact" />
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Renunță</v-btn>
          <v-btn color="primary" variant="flat" :loading="saving" @click="savePlan">Salvează</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { createMealPlan, listMealPlans, updateMealPlan } from "../services/mealPlans.service";

const plans = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const success = ref("");
const search = ref("");
const activeFilter = ref("ALL");
const dialog = ref(false);
const editingId = ref("");
const formError = ref("");

const headers = [
  { title: "Plan", key: "name" },
  { title: "Kcal", key: "estimatedCalories" },
  { title: "Mese/zi", key: "mealsPerDay" },
  { title: "Preț/zi", key: "estimatedPricePerDay" },
  { title: "Status", key: "active" },
  { title: "Acțiuni", key: "actions", sortable: false, align: "end" },
];

const activeFilterItems = [
  { title: "Toate", value: "ALL" },
  { title: "Active", value: "ACTIVE" },
  { title: "Inactive", value: "INACTIVE" },
];

const emptyForm = () => ({
  name: "",
  description: "",
  goal: "",
  estimatedCalories: 1800,
  mealsPerDay: 3,
  estimatedPricePerDay: 95,
  imageUrl: "",
  active: true,
  sortOrder: 99,
  examplesText: "",
  benefitsText: "",
  tagsText: "",
  priceOptions: [
    { days: 1, price: 95, label: "1 zi" },
    { days: 5, price: 455, label: "5 zile" },
    { days: 7, price: 630, label: "7 zile" },
  ],
});

const form = reactive(emptyForm());

const filteredPlans = computed(() => {
  const q = search.value.trim().toLowerCase();
  return plans.value.filter((plan) => {
    const activeOk =
      activeFilter.value === "ALL" ||
      (activeFilter.value === "ACTIVE" && plan.active !== false) ||
      (activeFilter.value === "INACTIVE" && plan.active === false);
    const searchable = [plan.name, plan.goal, plan.description, ...(plan.tags || [])].filter(Boolean).join(" ").toLowerCase();
    return activeOk && (!q || searchable.includes(q));
  });
});

const activePlans = computed(() => plans.value.filter((plan) => plan.active !== false));
const activeCount = computed(() => activePlans.value.length);
const averagePrice = computed(() => {
  if (!activePlans.value.length) return "0.00 lei";
  const avg = activePlans.value.reduce((sum, plan) => sum + Number(plan.estimatedPricePerDay || 0), 0) / activePlans.value.length;
  return formatMoney(avg);
});
const averageCalories = computed(() => {
  if (!activePlans.value.length) return "0 kcal";
  const avg = activePlans.value.reduce((sum, plan) => sum + Number(plan.estimatedCalories || 0), 0) / activePlans.value.length;
  return `${Math.round(avg)} kcal`;
});

function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function linesToArray(value) {
  return String(value || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function resetForm() {
  Object.assign(form, emptyForm());
  editingId.value = "";
  formError.value = "";
}

function openCreate() {
  resetForm();
  dialog.value = true;
}

function openEdit(plan) {
  resetForm();
  editingId.value = plan.id;
  Object.assign(form, {
    name: plan.name || "",
    description: plan.description || "",
    goal: plan.goal || "",
    estimatedCalories: Number(plan.estimatedCalories || 0),
    mealsPerDay: Number(plan.mealsPerDay || 3),
    estimatedPricePerDay: Number(plan.estimatedPricePerDay || 0),
    imageUrl: plan.imageUrl || "",
    active: plan.active !== false,
    sortOrder: Number(plan.sortOrder || 99),
    examplesText: Array.isArray(plan.examples) ? plan.examples.join("\n") : "",
    benefitsText: Array.isArray(plan.benefits) ? plan.benefits.join("\n") : "",
    tagsText: Array.isArray(plan.tags) ? plan.tags.join("\n") : "",
    priceOptions: Array.isArray(plan.priceOptions) && plan.priceOptions.length
      ? plan.priceOptions.map((option) => ({ ...option }))
      : emptyForm().priceOptions,
  });
  dialog.value = true;
}

function validateForm() {
  if (!form.name.trim()) return "Numele planului este obligatoriu.";
  if (form.description.trim().length < 10) return "Descrierea trebuie să aibă cel puțin 10 caractere.";
  if (!form.goal.trim()) return "Obiectivul planului este obligatoriu.";
  if (Number(form.estimatedCalories) <= 0) return "Caloriile estimate trebuie să fie pozitive.";
  if (Number(form.mealsPerDay) <= 0) return "Numărul de mese/zi trebuie să fie pozitiv.";
  if (Number(form.estimatedPricePerDay) <= 0) return "Prețul/zi trebuie să fie pozitiv.";
  return "";
}

function buildPayload() {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    goal: form.goal.trim(),
    estimatedCalories: Number(form.estimatedCalories || 0),
    mealsPerDay: Number(form.mealsPerDay || 3),
    estimatedPricePerDay: Number(form.estimatedPricePerDay || 0),
    imageUrl: form.imageUrl.trim(),
    active: Boolean(form.active),
    sortOrder: Number(form.sortOrder || 99),
    examples: linesToArray(form.examplesText),
    benefits: linesToArray(form.benefitsText),
    tags: linesToArray(form.tagsText),
    priceOptions: form.priceOptions.map((option) => ({
      days: Number(option.days || 1),
      price: Number(option.price || 0),
      label: option.label || `${option.days} zile`,
    })),
  };
}

async function loadPlans() {
  loading.value = true;
  error.value = "";
  try {
    const data = await listMealPlans({ includeInactive: true });
    plans.value = Array.isArray(data) ? data : [];
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca planurile.";
    plans.value = [];
  } finally {
    loading.value = false;
  }
}

async function savePlan() {
  formError.value = validateForm();
  if (formError.value) return;

  saving.value = true;
  error.value = "";
  success.value = "";

  try {
    const payload = buildPayload();
    if (editingId.value) {
      await updateMealPlan(editingId.value, payload);
      success.value = "Planul a fost actualizat.";
    } else {
      await createMealPlan(payload);
      success.value = "Planul a fost creat.";
    }
    dialog.value = false;
    await loadPlans();
  } catch (e) {
    formError.value = e?.message || "Nu s-a putut salva planul.";
  } finally {
    saving.value = false;
  }
}

async function toggleActive(plan) {
  error.value = "";
  success.value = "";
  try {
    await updateMealPlan(plan.id, { active: plan.active === false });
    success.value = plan.active === false ? "Plan activat." : "Plan dezactivat.";
    await loadPlans();
  } catch (e) {
    error.value = e?.message || "Nu s-a putut actualiza planul.";
  }
}

onMounted(loadPlans);
</script>

<style scoped>
.admin-plans-page {
  max-width: 1280px;
}
</style>
