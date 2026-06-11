<template>
  <div class="mx-auto admin-newsletter-page">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Newsletter</div>
        <div class="text-medium-emphasis">
          Abonări salvate în Firestore prin formularul de newsletter.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :to="{ name: 'admin' }">
          Înapoi la Admin
        </v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-refresh" :loading="loading" @click="loadSubscribers">
          Reîncarcă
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
      <v-col cols="12" sm="4">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ subscribers.length }}</div>
          <div class="font-weight-medium">Abonări totale</div>
          <div class="text-body-2 text-medium-emphasis">Toate emailurile salvate în colecția newsletterSubscribers.</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ activeCount }}</div>
          <div class="font-weight-medium">Active</div>
          <div class="text-body-2 text-medium-emphasis">Abonați care pot primi campanii mock.</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card rounded="xl" variant="tonal" class="pa-4 h-100">
          <div class="text-h5 font-weight-bold">{{ unsubscribedCount }}</div>
          <div class="font-weight-medium">Dezabonați</div>
          <div class="text-body-2 text-medium-emphasis">Păstrați pentru evidență, fără trimitere.</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl" elevation="8" class="mb-4">
      <div class="pa-4">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Caută email / nume / sursă"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              v-model="statusFilter"
              :items="statusFilterItems"
              label="Status"
              variant="outlined"
              density="compact"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="3" class="text-md-right">
            <v-btn variant="tonal" prepend-icon="mdi-file-export-outline" :disabled="filteredSubscribers.length === 0" @click="exportCsv">
              Export CSV
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </v-card>

    <v-data-table
      :items="filteredSubscribers"
      :headers="headers"
      :loading="loading"
      item-key="id"
      density="comfortable"
      :items-per-page="10"
    >
      <template #item.email="{ item }">
        <div class="font-weight-medium">{{ item.email }}</div>
        <div class="text-caption text-medium-emphasis">{{ item.name || 'fără nume' }}</div>
      </template>

      <template #item.status="{ item }">
        <v-select
          :model-value="item.status || 'ACTIVE'"
          :items="statusItems"
          density="compact"
          variant="outlined"
          hide-details
          style="min-width: 170px"
          :disabled="updatingId === item.id"
          @update:model-value="(value) => updateStatus(item, value)"
        >
          <template #selection="{ item: selected }">
            <v-chip size="small" label :color="statusColor(selected.value)" variant="tonal">
              {{ selected.title }}
            </v-chip>
          </template>
        </v-select>
      </template>

      <template #item.updatedAt="{ item }">
        {{ formatDate(item.updatedAt || item.createdAt) }}
      </template>

      <template #item.actions="{ item }">
        <v-btn size="small" variant="text" @click="openDetails(item)">
          Detalii
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-8 text-center">
          <v-icon icon="mdi-email-newsletter" size="52" class="mb-2" />
          <div class="text-h6 font-weight-bold">Nu există abonări newsletter</div>
          <div class="text-body-2 text-medium-emphasis mb-3">
            După ce un utilizator completează formularul, emailul va apărea aici.
          </div>
          <v-btn variant="tonal" :to="{ name: 'home' }">Mergi la Home</v-btn>
        </div>
      </template>
    </v-data-table>

    <v-dialog v-model="detailsDialog" max-width="620">
      <v-card rounded="xl" v-if="selectedSubscriber">
        <v-card-title class="font-weight-bold">
          Abonat newsletter
        </v-card-title>
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-3">{{ error }}</v-alert>

          <v-list density="compact" class="mb-3">
            <v-list-item title="Email" :subtitle="selectedSubscriber.email || '—'" />
            <v-list-item title="Nume" :subtitle="selectedSubscriber.name || '—'" />
            <v-list-item title="Sursă" :subtitle="selectedSubscriber.source || '—'" />
            <v-list-item title="Abonări repetate" :subtitle="String(selectedSubscriber.subscriptionCount || 1)" />
            <v-list-item title="Ultima actualizare" :subtitle="formatDate(selectedSubscriber.updatedAt || selectedSubscriber.createdAt)" />
          </v-list>

          <v-select v-model="subscriberForm.status" :items="statusItems" label="Status" variant="outlined" density="compact" />
          <v-textarea v-model="subscriberForm.adminNote" label="Notă admin" rows="3" variant="outlined" counter="500" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="detailsDialog = false">Închide</v-btn>
          <v-btn color="primary" variant="flat" :loading="updatingId === selectedSubscriber.id" @click="saveDetails">
            Salvează
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { listNewsletterSubscribers, updateNewsletterSubscriber } from "../services/newsletter.service";

const subscribers = ref([]);
const loading = ref(false);
const error = ref("");
const success = ref("");
const search = ref("");
const statusFilter = ref("ALL");
const updatingId = ref("");
const detailsDialog = ref(false);
const selectedSubscriber = ref(null);
const subscriberForm = reactive({ status: "ACTIVE", adminNote: "" });

const statusItems = [
  { title: "Activ", value: "ACTIVE" },
  { title: "Dezabonat", value: "UNSUBSCRIBED" },
];

const statusFilterItems = [{ title: "Toate", value: "ALL" }, ...statusItems];

const headers = [
  { title: "Email", key: "email" },
  { title: "Status", key: "status", sortable: false },
  { title: "Sursă", key: "source" },
  { title: "Actualizat", key: "updatedAt" },
  { title: "Acțiuni", key: "actions", sortable: false, align: "end" },
];

const filteredSubscribers = computed(() => {
  const q = search.value.trim().toLowerCase();
  return subscribers.value.filter((subscriber) => {
    const statusOk = statusFilter.value === "ALL" || (subscriber.status || "ACTIVE") === statusFilter.value;
    const searchable = [subscriber.email, subscriber.name, subscriber.source, subscriber.adminNote].filter(Boolean).join(" ").toLowerCase();
    return statusOk && (!q || searchable.includes(q));
  });
});

const activeCount = computed(() => subscribers.value.filter((item) => (item.status || "ACTIVE") === "ACTIVE").length);
const unsubscribedCount = computed(() => subscribers.value.filter((item) => item.status === "UNSUBSCRIBED").length);

function statusColor(status) {
  return status === "UNSUBSCRIBED" ? "warning" : "success";
}

function formatDate(value) {
  if (!value) return "—";
  if (value._seconds) return new Date(value._seconds * 1000).toLocaleString("ro-RO");
  if (value.seconds) return new Date(value.seconds * 1000).toLocaleString("ro-RO");
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("ro-RO");
}

async function loadSubscribers() {
  loading.value = true;
  error.value = "";
  try {
    const data = await listNewsletterSubscribers();
    subscribers.value = Array.isArray(data) ? data : [];
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca abonările.";
    subscribers.value = [];
  } finally {
    loading.value = false;
  }
}

async function updateStatus(item, status) {
  updatingId.value = item.id;
  error.value = "";
  success.value = "";
  try {
    const updated = await updateNewsletterSubscriber(item.id, { status });
    subscribers.value = subscribers.value.map((entry) => (entry.id === updated.id ? updated : entry));
    success.value = "Status newsletter actualizat.";
  } catch (e) {
    error.value = e?.message || "Nu s-a putut actualiza statusul.";
  } finally {
    updatingId.value = "";
  }
}

function openDetails(item) {
  selectedSubscriber.value = item;
  subscriberForm.status = item.status || "ACTIVE";
  subscriberForm.adminNote = item.adminNote || "";
  detailsDialog.value = true;
}

async function saveDetails() {
  if (!selectedSubscriber.value) return;
  updatingId.value = selectedSubscriber.value.id;
  error.value = "";
  success.value = "";
  try {
    const updated = await updateNewsletterSubscriber(selectedSubscriber.value.id, {
      status: subscriberForm.status,
      adminNote: subscriberForm.adminNote,
    });
    subscribers.value = subscribers.value.map((entry) => (entry.id === updated.id ? updated : entry));
    selectedSubscriber.value = updated;
    success.value = "Abonarea a fost actualizată.";
    detailsDialog.value = false;
  } catch (e) {
    error.value = e?.message || "Nu s-au putut salva detaliile.";
  } finally {
    updatingId.value = "";
  }
}

function noDiacritics(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ă/g, "a").replace(/Ă/g, "A")
    .replace(/â/g, "a").replace(/Â/g, "A")
    .replace(/î/g, "i").replace(/Î/g, "I")
    .replace(/ș/g, "s").replace(/Ș/g, "S")
    .replace(/ţ/g, "t").replace(/Ţ/g, "T")
    .replace(/ț/g, "t").replace(/Ț/g, "T");
}

function csv(value) {
  return `"${noDiacritics(value).replace(/"/g, '""')}"`;
}

function exportCsv() {
  const rows = [
    ["Email", "Nume", "Status", "Sursa", "Actualizat", "Nota admin"],
    ...filteredSubscribers.value.map((item) => [
      item.email,
      item.name,
      item.status || "ACTIVE",
      item.source,
      formatDate(item.updatedAt || item.createdAt),
      item.adminNote,
    ]),
  ];

  const csvContent = `sep=;\r\n${rows.map((row) => row.map(csv).join(";")).join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `calendiet-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(loadSubscribers);
</script>

<style scoped>
.admin-newsletter-page {
  max-width: 1200px;
}
</style>
