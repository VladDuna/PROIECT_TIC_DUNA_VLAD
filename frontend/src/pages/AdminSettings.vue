<template>
  <div class="admin-settings-page mx-auto">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Setări platformă</div>
        <div class="text-medium-emphasis">
          Configurează pragurile comerciale și taxele folosite în coș, checkout, comenzi și Stripe.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :to="{ name: 'admin' }">
          Înapoi la Admin
        </v-btn>
        <v-btn variant="tonal" prepend-icon="mdi-refresh" :loading="loading" @click="loadSettings">
          Reîncarcă
        </v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" :loading="saving" @click="saveSettings">
          Salvează setările
        </v-btn>
      </div>
    </div>

    <v-alert type="info" variant="tonal" class="mb-4">
      Aceste valori sunt citite și de backend. Chiar dacă un utilizator modifică totalul din frontend, comanda este recalculată pe server.
    </v-alert>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">{{ success }}</v-alert>

    <v-row>
      <v-col cols="12" md="8">
        <v-card rounded="xl" elevation="8" class="pa-4 mb-4">
          <div class="text-h6 font-weight-bold mb-3">Praguri comandă și livrare</div>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.minimumOrder" type="number" label="Prag comandă minimă recomandată" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.reducedDeliveryThreshold" type="number" label="Prag livrare redusă" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.freeDeliveryThreshold" type="number" label="Prag livrare gratuită" suffix="lei" variant="outlined" />
            </v-col>
          </v-row>
        </v-card>

        <v-card rounded="xl" elevation="8" class="pa-4 mb-4">
          <div class="text-h6 font-weight-bold mb-3">Taxe de livrare</div>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.lowOrderDeliveryFee" type="number" label="Sub prag minim" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.standardDeliveryFee" type="number" label="Livrare standard" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.reducedDeliveryFee" type="number" label="Livrare redusă" suffix="lei" variant="outlined" />
            </v-col>
          </v-row>
        </v-card>

        <v-card rounded="xl" elevation="8" class="pa-4 mb-4">
          <div class="text-h6 font-weight-bold mb-3">Taxe platformă</div>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.serviceFeePercentDisplay" type="number" label="Taxă serviciu" suffix="%" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.minimumServiceFee" type="number" label="Taxă serviciu minimă" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.maximumServiceFee" type="number" label="Taxă serviciu maximă" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.packagingFeePerItem" type="number" label="Taxă ambalare / produs sau pachet" suffix="lei" variant="outlined" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.maximumPackagingFee" type="number" label="Taxă ambalare maximă" suffix="lei" variant="outlined" />
            </v-col>
          </v-row>
        </v-card>

        <v-card rounded="xl" elevation="8" class="pa-4">
          <div class="d-flex align-center justify-space-between ga-3 mb-3">
            <div>
              <div class="text-h6 font-weight-bold">Taxă condiții speciale</div>
              <div class="text-body-2 text-medium-emphasis">Pentru vreme rea, zile aglomerate sau intervale speciale.</div>
            </div>
            <v-switch v-model="form.weatherFeeEnabled" color="primary" label="Activă" hide-details />
          </div>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field v-model.number="form.weatherFee" type="number" label="Valoare taxă" suffix="lei" variant="outlined" :disabled="!form.weatherFeeEnabled" />
            </v-col>
            <v-col cols="12" md="8">
              <v-text-field v-model="form.weatherFeeMessage" label="Mesaj pentru utilizator" variant="outlined" :disabled="!form.weatherFeeEnabled" />
            </v-col>
          </v-row>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card rounded="xl" elevation="10" class="pa-4 summary-card">
          <div class="text-h6 font-weight-bold mb-3">Preview calcul</div>
          <v-text-field v-model.number="previewSubtotal" type="number" label="Subtotal exemplu" suffix="lei" variant="outlined" density="compact" />
          <v-text-field v-model.number="previewItems" type="number" label="Produse / pachete" variant="outlined" density="compact" />

          <v-divider class="my-3" />
          <div class="d-flex justify-space-between mb-2"><span>Subtotal</span><strong>{{ money(preview.subtotal) }}</strong></div>
          <div v-if="preview.smallOrderFee > 0" class="d-flex justify-space-between mb-2 text-warning"><span>Taxă comandă mică</span><strong>{{ money(preview.smallOrderFee) }}</strong></div>
          <div class="d-flex justify-space-between mb-2"><span>Taxă serviciu</span><strong>{{ money(preview.serviceFee) }}</strong></div>
          <div class="d-flex justify-space-between mb-2"><span>Taxă ambalare</span><strong>{{ money(preview.packagingFee) }}</strong></div>
          <div v-if="preview.weatherFee > 0" class="d-flex justify-space-between mb-2"><span>Taxă condiții speciale</span><strong>{{ money(preview.weatherFee) }}</strong></div>
          <div class="d-flex justify-space-between mb-2"><span>Taxă livrare</span><strong>{{ preview.deliveryFee === 0 ? 'Gratuită' : money(preview.deliveryFee) }}</strong></div>
          <v-divider class="my-3" />
          <div class="d-flex justify-space-between text-h6"><span>Total</span><strong>{{ money(preview.total) }}</strong></div>

          <v-btn block variant="tonal" color="warning" class="mt-4" :loading="saving" @click="resetSettings">
            Resetează la valorile standard
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { getBusinessSettings, resetBusinessSettings, updateBusinessSettings } from "../services/platformSettings.service";

const loading = ref(false);
const saving = ref(false);
const error = ref("");
const success = ref("");
const previewSubtotal = ref(79);
const previewItems = ref(1);

const form = reactive({
  minimumOrder: 70,
  freeDeliveryThreshold: 180,
  reducedDeliveryThreshold: 130,
  standardDeliveryThreshold: 70,
  lowOrderDeliveryFee: 11.99,
  standardDeliveryFee: 7.99,
  reducedDeliveryFee: 4.99,
  serviceFeePercentDisplay: 4.5,
  minimumServiceFee: 2.49,
  maximumServiceFee: 7.99,
  packagingFeePerItem: 1.49,
  maximumPackagingFee: 5.99,
  weatherFeeEnabled: false,
  weatherFee: 0,
  weatherFeeMessage: "Taxă condiții speciale activată temporar.",
});

function money(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function round(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function applySettings(settings = {}) {
  Object.assign(form, {
    ...settings,
    serviceFeePercentDisplay: Number(settings.serviceFeePercent || 0) * 100,
  });
}

function payload() {
  return {
    ...form,
    serviceFeePercent: Number(form.serviceFeePercentDisplay || 0) / 100,
  };
}

const preview = computed(() => {
  const subtotal = Math.max(0, Number(previewSubtotal.value || 0));
  const items = Math.max(1, Number(previewItems.value || 1));
  const smallOrderFee = subtotal > 0 && subtotal < form.minimumOrder ? round(form.minimumOrder - subtotal) : 0;
  const serviceFee = subtotal > 0 ? round(Math.min(form.maximumServiceFee, Math.max(form.minimumServiceFee, subtotal * (form.serviceFeePercentDisplay / 100)))) : 0;
  const packagingFee = subtotal > 0 ? round(Math.min(form.maximumPackagingFee, items * form.packagingFeePerItem)) : 0;
  const weatherFee = subtotal > 0 && form.weatherFeeEnabled ? round(form.weatherFee) : 0;
  let deliveryFee = 0;
  if (subtotal > 0 && subtotal < form.minimumOrder) deliveryFee = form.lowOrderDeliveryFee;
  else if (subtotal >= form.minimumOrder && subtotal < form.reducedDeliveryThreshold) deliveryFee = form.standardDeliveryFee;
  else if (subtotal >= form.reducedDeliveryThreshold && subtotal < form.freeDeliveryThreshold) deliveryFee = form.reducedDeliveryFee;
  const total = round(subtotal + smallOrderFee + serviceFee + packagingFee + weatherFee + deliveryFee);
  return { subtotal, smallOrderFee, serviceFee, packagingFee, weatherFee, deliveryFee, total };
});

async function loadSettings() {
  loading.value = true;
  error.value = "";
  try {
    const settings = await getBusinessSettings();
    applySettings(settings);
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca setările.";
  } finally {
    loading.value = false;
  }
}

async function saveSettings() {
  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    const settings = await updateBusinessSettings(payload());
    applySettings(settings);
    success.value = "Setările au fost salvate. Utilizatorii vor vedea noile taxe după reîncărcarea coșului/checkout-ului.";
  } catch (e) {
    error.value = e?.message || "Nu s-au putut salva setările.";
  } finally {
    saving.value = false;
  }
}

async function resetSettings() {
  saving.value = true;
  error.value = "";
  success.value = "";
  try {
    const settings = await resetBusinessSettings();
    applySettings(settings);
    success.value = "Setările au fost resetate la valorile standard.";
  } catch (e) {
    error.value = e?.message || "Nu s-au putut reseta setările.";
  } finally {
    saving.value = false;
  }
}

onMounted(loadSettings);
</script>

<style scoped>
.admin-settings-page {
  max-width: 1280px;
}
.summary-card {
  position: sticky;
  top: 90px;
}
</style>
