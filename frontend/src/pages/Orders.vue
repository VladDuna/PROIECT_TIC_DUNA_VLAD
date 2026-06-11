<template>
  <div class="orders-page mx-auto">
    <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Comenzile mele</div>
        <div class="text-medium-emphasis">
          Urmărește comenzile plasate prin checkout și statusul actualizat de administrator.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-food-fork-drink" :to="{ name: 'recipes' }">
          Înapoi la Meniu
        </v-btn>
        <v-btn color="primary" variant="flat" :loading="loading" prepend-icon="mdi-refresh" @click="loadOrders">
          Reîncarcă
        </v-btn>
      </div>
    </div>

    <v-alert type="info" variant="tonal" class="mb-5">
      Pentru plata Stripe, comanda rămâne salvată chiar dacă plata este anulată. O poți reîncerca direct din această pagină.
    </v-alert>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>

    <v-alert v-if="actionMessage" type="success" variant="tonal" class="mb-4">
      {{ actionMessage }}
    </v-alert>

    <v-card rounded="xl" elevation="8" class="mb-5">
      <div class="pa-4 d-flex flex-wrap align-center ga-3">
        <div class="text-subtitle-1 font-weight-bold mr-2">Filtru status</div>

        <v-chip
          label
          :variant="selectedStatus === 'ALL' ? 'flat' : 'tonal'"
          color="primary"
          @click="selectedStatus = 'ALL'"
        >
          Toate
        </v-chip>

        <v-chip
          v-for="status in statusOptions"
          :key="status.value"
          label
          :color="status.color"
          :variant="selectedStatus === status.value ? 'flat' : 'tonal'"
          @click="selectedStatus = status.value"
        >
          {{ status.label }}
        </v-chip>
      </div>
    </v-card>

    <div v-if="loading" class="text-center text-medium-emphasis py-10">
      Se încarcă comenzile...
    </div>

    <v-card v-else-if="orders.length === 0" rounded="xl" elevation="8" class="text-center pa-8">
      <v-icon icon="mdi-receipt-text-outline" size="56" class="mb-3" />
      <div class="text-h6 font-weight-bold mb-2">Nu ai comenzi încă</div>
      <div class="text-medium-emphasis mb-4">
        Adaugă mese în coș și finalizează checkout-ul pentru a vedea comenzile aici.
      </div>
      <v-btn color="primary" variant="flat" :to="{ name: 'recipes' }">
        Deschide Meniul
      </v-btn>
    </v-card>

    <v-card v-else-if="filteredOrders.length === 0" rounded="xl" elevation="8" class="text-center pa-8">
      <v-icon icon="mdi-filter-off-outline" size="48" class="mb-3" />
      <div class="text-h6 font-weight-bold mb-2">Nu există comenzi cu acest status</div>
      <v-btn variant="tonal" @click="selectedStatus = 'ALL'">Afișează toate comenzile</v-btn>
    </v-card>

    <div v-else class="d-flex flex-column ga-4">
      <v-card v-for="order in filteredOrders" :key="order.id" rounded="xl" elevation="8">
        <div class="pa-4">
          <div class="d-flex flex-wrap justify-space-between align-start ga-3 mb-3">
            <div>
              <div class="text-h6 font-weight-bold">Comandă #{{ shortOrderId(order.id) }}</div>
              <div class="text-body-2 text-medium-emphasis">
                Plasată: {{ formatOrderDate(order.createdAt) }} · Livrare: {{ order.deliveryDate || '—' }}
              </div>
            </div>

            <div class="d-flex flex-wrap ga-2 align-center">
              <v-chip
                label
                :color="getOrderStatusMeta(order.status).color"
                variant="tonal"
              >
                {{ formatOrderStatus(order.status) }}
              </v-chip>
              <v-chip label :color="getPaymentStatusMeta(order.paymentStatus).color" variant="tonal">
                {{ formatPaymentStatus(order.paymentStatus) }}
              </v-chip>
              <v-chip label variant="flat" color="primary">
                {{ formatMoney(order.total) }}
              </v-chip>
            </div>
          </div>

          <v-alert
            v-if="isStripeRetryable(order)"
            type="warning"
            variant="tonal"
            density="comfortable"
            class="mb-4"
            rounded="lg"
          >
            Plata Stripe pentru această comandă nu este finalizată. Poți relua plata fără să creezi o comandă nouă.
            <template #append>
              <v-btn
                size="small"
                color="primary"
                variant="flat"
                :loading="retryingOrderId === order.id"
                @click="retryStripePayment(order)"
              >
                Reîncearcă plata
              </v-btn>
            </template>
          </v-alert>

          <v-progress-linear
            v-if="order.status !== 'CANCELLED'"
            :model-value="getStatusProgressValue(order.status)"
            height="8"
            rounded
            class="mb-4"
          />

          <v-alert v-else type="error" variant="tonal" density="compact" class="mb-4">
            Comanda este anulată.
          </v-alert>

          <div class="order-timeline mb-4" v-if="order.status !== 'CANCELLED'">
            <div
              v-for="(step, index) in activeFlow"
              :key="step"
              class="timeline-step"
              :class="{
                'timeline-step--done': isStatusStepDone(order.status, step),
                'timeline-step--current': isCurrentStep(order.status, step),
              }"
            >
              <div class="timeline-node">
                <v-icon :icon="timelineIcon(step)" size="18" />
              </div>
              <div class="timeline-line" v-if="index < activeFlow.length - 1" />
              <div class="timeline-label">
                <strong>{{ formatOrderStatus(step) }}</strong>
                <span>{{ getOrderStatusMeta(step).description }}</span>
              </div>
            </div>
          </div>

          <div class="d-flex flex-wrap ga-2 mb-4">
            <v-btn size="small" variant="tonal" prepend-icon="mdi-file-document-outline" :to="{ name: 'orderReceipt', params: { id: order.id } }">
              Document comandă
            </v-btn>
            <v-btn
              size="small"
              variant="tonal"
              prepend-icon="mdi-cart-outline"
              :loading="reorderingOrderId === order.id"
              @click="repeatOrder(order)"
            >
              Comandă din nou
            </v-btn>
          </div>

          <v-row>
            <v-col cols="12" md="7">
              <div class="text-subtitle-2 font-weight-bold mb-2">Produse</div>
              <div v-for="item in order.items || []" :key="`${order.id}-${item.mealId || item.planId || item.name}`" class="d-flex justify-space-between ga-3 text-body-2 mb-1">
                <span>
                  {{ item.quantity }} × {{ item.name }}
                  <v-chip size="x-small" label variant="tonal" class="ml-1">
                    {{ item.type === 'plan' ? 'Plan' : 'Masă' }}
                  </v-chip>
                </span>
                <strong>{{ formatMoney(Number(item.price || 0) * Number(item.quantity || 1)) }}</strong>
              </div>
            </v-col>

            <v-col cols="12" md="5">
              <div class="text-subtitle-2 font-weight-bold mb-2">Detalii livrare și plată</div>
              <div class="text-body-2 text-medium-emphasis">
                {{ order.address?.city || '—' }}, {{ order.address?.street || '—' }}<br />
                {{ order.address?.details || 'Fără detalii suplimentare' }}<br />
                Metodă plată: {{ formatPaymentMethod(order.paymentMethod) }}<br />
                Provider: {{ order.paymentProvider || (order.paymentMethod === 'stripe_test' ? 'stripe' : 'manual') }}
              </div>
            </v-col>
          </v-row>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { listMyOrders } from "../services/orders.service";
import { createStripeCheckoutSession } from "../services/payments.service";
import { useCartStore } from "../stores/cart";
import {
  ACTIVE_ORDER_FLOW,
  ORDER_STATUS_OPTIONS,
  formatMoney,
  formatOrderDate,
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getStatusProgressValue,
  isStatusStepDone,
  shortOrderId,
} from "../utils/orderStatus";

const router = useRouter();
const cart = useCartStore();

const orders = ref([]);
const loading = ref(false);
const error = ref("");
const actionMessage = ref("");
const selectedStatus = ref("ALL");
const retryingOrderId = ref("");
const reorderingOrderId = ref("");

const statusOptions = ORDER_STATUS_OPTIONS;
const activeFlow = ACTIVE_ORDER_FLOW;

const filteredOrders = computed(() => {
  if (selectedStatus.value === "ALL") return orders.value;
  return orders.value.filter((order) => (order.status || "PENDING") === selectedStatus.value);
});

function isStripeRetryable(order) {
  return (
    order?.paymentMethod === "stripe_test" &&
    (order.paymentStatus || "UNPAID") !== "PAID" &&
    (order.status || "PENDING") !== "CANCELLED"
  );
}

async function retryStripePayment(order) {
  if (!order?.id) return;

  retryingOrderId.value = order.id;
  error.value = "";
  actionMessage.value = "";

  try {
    const session = await createStripeCheckoutSession(order.id);
    if (!session?.url) throw new Error("Stripe nu a returnat URL-ul de plată.");
    sessionStorage.setItem("calendiet.pendingStripeOrderId", order.id);
    actionMessage.value = "Se redeschide pagina Stripe pentru comanda selectată...";
    window.location.href = session.url;
  } catch (e) {
    error.value = e?.message || "Nu s-a putut relua plata Stripe.";
  } finally {
    retryingOrderId.value = "";
  }
}

function repeatOrder(order) {
  if (!order?.id) return;

  reorderingOrderId.value = order.id;
  error.value = "";
  actionMessage.value = "";

  try {
    const count = cart.replaceWithOrder(order);
    if (!count) throw new Error("Comanda selectată nu conține produse care pot fi adăugate în coș.");

    sessionStorage.setItem("calendiet.reorderSourceOrderId", order.id);
    router.push({
      name: "checkout",
      query: { reorder: order.id },
    });
  } catch (e) {
    error.value = e?.message || "Nu s-a putut recrea comanda în coș.";
  } finally {
    reorderingOrderId.value = "";
  }
}


function isCurrentStep(currentStatus, stepStatus) {
  return String(currentStatus || "PENDING").toUpperCase() === String(stepStatus || "PENDING").toUpperCase();
}

function timelineIcon(status) {
  const map = {
    PENDING: "mdi-clock-outline",
    CONFIRMED: "mdi-check-circle-outline",
    PREPARING: "mdi-chef-hat",
    DELIVERED: "mdi-truck-check-outline",
  };
  return map[String(status || "PENDING").toUpperCase()] || "mdi-circle-outline";
}

async function loadOrders() {
  loading.value = true;
  error.value = "";

  try {
    orders.value = await listMyOrders();
  } catch (e) {
    error.value = e?.message || "Nu s-au putut încărca comenzile.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadOrders);
</script>

<style scoped>
.orders-page {
  max-width: 1100px;
}

.order-timeline {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.timeline-step {
  position: relative;
  min-height: 96px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
}

.timeline-step--done {
  border-color: rgba(var(--v-theme-primary), 0.45);
  background: rgba(var(--v-theme-primary), 0.1);
}

.timeline-step--current {
  box-shadow: 0 0 0 1px rgba(var(--v-theme-primary), 0.6), 0 12px 34px rgba(0, 0, 0, 0.25);
}

.timeline-node {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.72);
}

.timeline-step--done .timeline-node {
  color: white;
  background: rgb(var(--v-theme-primary));
}

.timeline-label {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.timeline-label span {
  font-size: 0.78rem;
  opacity: 0.72;
  line-height: 1.25;
}

@media (max-width: 860px) {
  .order-timeline {
    grid-template-columns: 1fr;
  }
}
</style>
