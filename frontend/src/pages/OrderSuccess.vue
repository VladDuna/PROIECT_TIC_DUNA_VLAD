<template>
  <div class="success-page mx-auto">
    <v-card rounded="xl" elevation="10" class="pa-6 text-center">
      <v-icon icon="mdi-check-circle-outline" size="72" color="success" class="mb-3" />
      <div class="text-h4 font-weight-bold mb-2">Comanda a fost plasată</div>
      <div class="text-medium-emphasis mb-5">
        Comanda a fost salvată în Firestore și poate fi urmărită în pagina „Comenzile mele”.
      </div>

      <v-alert v-if="error" type="error" variant="tonal" class="mb-4 text-left">
        {{ error }}
      </v-alert>

      <v-card v-if="loading" rounded="lg" variant="tonal" class="pa-4 mb-4">
        Se încarcă detaliile comenzii...
      </v-card>

      <v-card v-else rounded="lg" variant="tonal" class="pa-4 mb-5 text-left">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Comandă #{{ shortOrderId(orderId) }}</div>
            <div class="text-body-2 text-medium-emphasis">
              Status inițial: {{ formatOrderStatus(order?.status || route.query.status || 'PENDING') }}
            </div>
          </div>

          <v-chip
            label
            :color="getOrderStatusMeta(order?.status || route.query.status || 'PENDING').color"
            variant="flat"
          >
            {{ formatOrderStatus(order?.status || route.query.status || 'PENDING') }}
          </v-chip>
        </div>

        <v-progress-linear
          :model-value="getStatusProgressValue(order?.status || route.query.status || 'PENDING')"
          height="8"
          rounded
          class="mb-4"
        />

        <div v-if="order">
          <div class="text-body-2 mb-2">
            <strong>Total:</strong> {{ formatMoney(order.total) }}
          </div>
          <div class="text-body-2 mb-2">
            <strong>Livrare:</strong> {{ order.deliveryDate || '—' }} · {{ order.address?.city || '—' }}, {{ order.address?.street || '—' }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            Produse: {{ formatOrderItems(order.items) }}
          </div>
        </div>

        <div v-else class="text-body-2 text-medium-emphasis">
          Detaliile complete apar în istoricul comenzilor. Acest ecran confirmă plasarea comenzii și ID-ul ei.
        </div>
      </v-card>

      <div class="d-flex flex-wrap justify-center ga-3">
        <v-btn color="primary" variant="flat" :to="{ name: 'orders' }" prepend-icon="mdi-receipt-text-outline">
          Vezi comenzile mele
        </v-btn>
        <v-btn variant="tonal" :to="{ name: 'recipes' }" prepend-icon="mdi-food-fork-drink">
          Înapoi la Meniu
        </v-btn>
        <v-btn variant="text" :to="{ name: 'home' }">
          Acasă
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { getMyOrder } from "../services/orders.service";
import {
  formatMoney,
  formatOrderStatus,
  getOrderStatusMeta,
  getStatusProgressValue,
  shortOrderId,
} from "../utils/orderStatus";

const route = useRoute();

const order = ref(null);
const loading = ref(false);
const error = ref("");

const orderId = computed(() => route.params.id || "");

function formatOrderItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) return "—";
  return items.map((item) => `${item.quantity || 1} × ${item.name}`).join(", ");
}

async function loadOrder() {
  if (!orderId.value) return;

  loading.value = true;
  error.value = "";

  try {
    order.value = await getMyOrder(orderId.value);
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca detaliile comenzii.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadOrder);
</script>

<style scoped>
.success-page {
  max-width: 780px;
}
</style>
