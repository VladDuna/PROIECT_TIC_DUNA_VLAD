<template>
  <div class="addresses-page mx-auto">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Adrese de livrare</div>
        <div class="text-medium-emphasis">
          Salvează adresele folosite la checkout. Adresa implicită se completează automat în pagina de comandă.
        </div>
      </div>

      <v-btn color="primary" variant="flat" prepend-icon="mdi-plus" @click="startAdd">
        Adaugă adresă
      </v-btn>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" rounded="lg">
      {{ error }}
    </v-alert>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4" rounded="lg">
      {{ success }}
    </v-alert>

    <v-row>
      <v-col cols="12" md="5">
        <v-card rounded="xl" elevation="10">
          <v-card-title class="font-weight-bold">
            {{ editingId ? 'Editează adresa' : 'Adresă nouă' }}
          </v-card-title>
          <v-card-subtitle>
            Pentru proiect, adresele se salvează în documentul utilizatorului din Firestore.
          </v-card-subtitle>

          <v-card-text>
            <v-form @submit.prevent="saveAddress">
              <v-text-field v-model="form.label" label="Etichetă *" placeholder="Acasă / Birou" variant="outlined" />
              <v-text-field v-model="form.recipientName" label="Nume destinatar *" variant="outlined" />
              <v-text-field v-model="form.phone" label="Telefon *" variant="outlined" />
              <v-text-field v-model="form.city" label="Oraș / Sector *" variant="outlined" />
              <v-text-field v-model="form.street" label="Adresă *" placeholder="Stradă, număr, bloc, scară" variant="outlined" />
              <v-textarea v-model="form.details" label="Detalii pentru curier" rows="3" variant="outlined" />
              <v-switch v-model="form.isDefault" color="primary" label="Setează ca adresă implicită" />
            </v-form>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-btn variant="tonal" @click="resetForm">Curăță</v-btn>
            <v-spacer />
            <v-btn color="primary" variant="flat" :loading="saving" @click="saveAddress">
              Salvează
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="7">
        <v-card rounded="xl" elevation="10">
          <v-card-title class="font-weight-bold">Adrese salvate</v-card-title>
          <v-card-subtitle>
            Poți păstra mai multe adrese și poți alege una implicită pentru checkout.
          </v-card-subtitle>

          <v-card-text>
            <div v-if="loading" class="text-medium-emphasis">
              Se încarcă adresele...
            </div>

            <v-card v-else-if="addresses.length === 0" rounded="xl" variant="tonal" class="pa-6 text-center">
              <v-icon icon="mdi-map-marker-off-outline" size="56" class="mb-3" />
              <div class="text-h6 font-weight-bold mb-2">Nu ai adrese salvate</div>
              <div class="text-medium-emphasis mb-4">
                Adaugă o adresă ca să o poți folosi rapid la checkout.
              </div>
              <v-btn color="primary" variant="flat" @click="startAdd">Adaugă prima adresă</v-btn>
            </v-card>

            <div v-else class="d-flex flex-column ga-3">
              <v-card v-for="address in addresses" :key="address.id" rounded="lg" variant="outlined">
                <div class="pa-4">
                  <div class="d-flex flex-wrap justify-space-between align-start ga-3">
                    <div>
                      <div class="d-flex flex-wrap align-center ga-2 mb-1">
                        <div class="text-subtitle-1 font-weight-bold">{{ address.label }}</div>
                        <v-chip v-if="address.isDefault" color="primary" size="small" label variant="tonal">
                          implicită
                        </v-chip>
                      </div>
                      <div class="text-body-2">
                        {{ address.recipientName }} · {{ address.phone }}
                      </div>
                      <div class="text-body-2 text-medium-emphasis">
                        {{ address.city }}, {{ address.street }}
                      </div>
                      <div v-if="address.details" class="text-body-2 text-medium-emphasis mt-1">
                        Detalii: {{ address.details }}
                      </div>
                    </div>

                    <div class="d-flex flex-wrap ga-2">
                      <v-btn size="small" variant="tonal" @click="editAddress(address)">
                        Editează
                      </v-btn>
                      <v-btn
                        size="small"
                        variant="tonal"
                        color="primary"
                        :disabled="address.isDefault"
                        @click="makeDefault(address.id)"
                      >
                        Implicită
                      </v-btn>
                      <v-btn size="small" variant="text" color="error" @click="deleteAddress(address.id)">
                        Șterge
                      </v-btn>
                    </div>
                  </div>
                </div>
              </v-card>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { getMe, updateMe } from "../services/users.service";

const loading = ref(false);
const saving = ref(false);
const error = ref("");
const success = ref("");
const addresses = ref([]);
const editingId = ref(null);

const emptyForm = () => ({
  label: "Acasă",
  recipientName: "",
  phone: "",
  city: "București",
  street: "",
  details: "",
  isDefault: false,
});

const form = reactive(emptyForm());

function uid() {
  return `addr_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
}

function normalizeAddress(address) {
  return {
    id: address.id || uid(),
    label: String(address.label || "Adresă").trim(),
    recipientName: String(address.recipientName || "").trim(),
    phone: String(address.phone || "").trim(),
    city: String(address.city || "").trim(),
    street: String(address.street || "").trim(),
    details: String(address.details || "").trim(),
    isDefault: Boolean(address.isDefault),
  };
}

function validateAddress(payload) {
  const digits = payload.phone.replace(/\D/g, "");
  if (!payload.label || payload.label.length < 2) return "Completează o etichetă pentru adresă.";
  if (!payload.recipientName || payload.recipientName.length < 2) return "Completează numele destinatarului.";
  if (digits.length < 10) return "Telefonul trebuie să conțină cel puțin 10 cifre.";
  if (!payload.city || payload.city.length < 2) return "Completează orașul sau sectorul.";
  if (!payload.street || payload.street.length < 3) return "Completează adresa de livrare.";
  return "";
}

function setForm(address) {
  Object.assign(form, emptyForm(), address || {});
}

function resetForm() {
  editingId.value = null;
  setForm(emptyForm());
}

function startAdd() {
  error.value = "";
  success.value = "";
  resetForm();
  if (addresses.value.length === 0) form.isDefault = true;
}

function editAddress(address) {
  error.value = "";
  success.value = "";
  editingId.value = address.id;
  setForm(address);
}

async function persist(nextAddresses, message) {
  saving.value = true;
  error.value = "";
  success.value = "";

  try {
    let normalized = nextAddresses.map(normalizeAddress);

    if (normalized.length > 0 && !normalized.some((item) => item.isDefault)) {
      normalized = normalized.map((item, index) => ({ ...item, isDefault: index === 0 }));
    }

    const defaultAddress = normalized.find((item) => item.isDefault) || null;
    await updateMe({ addresses: normalized, defaultAddressId: defaultAddress?.id || null });

    addresses.value = normalized;
    success.value = message;
  } catch (e) {
    error.value = e?.message || "Nu s-au putut salva adresele.";
  } finally {
    saving.value = false;
  }
}

async function saveAddress() {
  const payload = normalizeAddress({ ...form, id: editingId.value || uid() });
  const validationError = validateAddress(payload);
  if (validationError) {
    error.value = validationError;
    success.value = "";
    return;
  }

  let next = [...addresses.value];
  const index = next.findIndex((item) => item.id === payload.id);

  if (payload.isDefault) {
    next = next.map((item) => ({ ...item, isDefault: false }));
  }

  if (index >= 0) next[index] = payload;
  else next.push(payload);

  if (next.length === 1) next[0].isDefault = true;

  await persist(next, editingId.value ? "Adresa a fost actualizată." : "Adresa a fost adăugată.");
  resetForm();
}

async function makeDefault(id) {
  const next = addresses.value.map((item) => ({ ...item, isDefault: item.id === id }));
  await persist(next, "Adresa implicită a fost actualizată.");
}

async function deleteAddress(id) {
  const next = addresses.value.filter((item) => item.id !== id);
  await persist(next, "Adresa a fost ștearsă.");
  if (editingId.value === id) resetForm();
}

async function loadAddresses() {
  loading.value = true;
  error.value = "";

  try {
    const me = await getMe();
    const raw = Array.isArray(me?.addresses) ? me.addresses : [];
    const defaultId = me?.defaultAddressId;
    let normalized = raw.map(normalizeAddress);

    if (defaultId && normalized.some((item) => item.id === defaultId)) {
      normalized = normalized.map((item) => ({ ...item, isDefault: item.id === defaultId }));
    }

    addresses.value = normalized;
    if (normalized.length === 0) form.isDefault = true;
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca adresele.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadAddresses);
</script>

<style scoped>
.addresses-page {
  max-width: 1180px;
}
</style>
