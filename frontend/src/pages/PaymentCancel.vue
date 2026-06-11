<template>
  <div class="payment-result-page mx-auto">
    <v-card rounded="xl" elevation="10" class="pa-6 text-center">
      <v-icon icon="mdi-credit-card-remove-outline" size="72" color="warning" class="mb-3" />
      <div class="text-h4 font-weight-bold mb-2">Plata nu a fost finalizată</div>
      <div class="text-medium-emphasis mb-5">
        Ai revenit din Stripe fără să finalizezi plata. Comanda rămâne salvată, dar plata este marcată ca nefinalizată.
      </div>

      <v-alert v-if="loading" type="info" variant="tonal" class="mb-4 text-left">
        Se actualizează statusul plății...
      </v-alert>

      <v-alert v-if="error" type="error" variant="tonal" class="mb-4 text-left">
        {{ error }}
      </v-alert>

      <v-alert type="warning" variant="tonal" class="mb-5 text-left">
        Coșul nu este golit când plata Stripe este anulată. Poți reîncerca plata pentru aceeași comandă sau poți reveni la meniu.
      </v-alert>

      <v-card v-if="orderId" rounded="lg" variant="tonal" class="pa-4 mb-5 text-left">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">Comandă #{{ shortOrderId(orderId) }}</div>
            <div class="text-body-2 text-medium-emphasis">
              Status plată: {{ order ? formatPaymentStatus(order.paymentStatus) : 'Nefinalizată' }}
            </div>
          </div>

          <v-chip v-if="order" label :color="getPaymentStatusMeta(order.paymentStatus).color" variant="flat">
            {{ formatPaymentStatus(order.paymentStatus) }}
          </v-chip>
        </div>

        <template v-if="order">
          <v-row>
            <v-col cols="12" md="6">
              <div class="text-body-2"><strong>Total:</strong> {{ formatMoney(order.total) }}</div>
              <div class="text-body-2"><strong>Status comandă:</strong> {{ formatOrderStatus(order.status) }}</div>
            </v-col>
            <v-col cols="12" md="6">
              <div class="text-body-2"><strong>Metodă plată:</strong> {{ formatPaymentMethod(order.paymentMethod) }}</div>
              <div class="text-body-2"><strong>Livrare:</strong> {{ order.deliveryDate || '—' }}</div>
            </v-col>
          </v-row>
        </template>
      </v-card>

      <div class="d-flex flex-wrap justify-center ga-3">
        <v-btn
          v-if="canRetryPayment"
          color="primary"
          variant="flat"
          :loading="retrying"
          prepend-icon="mdi-credit-card-refresh-outline"
          @click="retryPayment"
        >
          Reîncearcă plata Stripe
        </v-btn>
        <v-btn variant="tonal" :to="{ name: 'orders' }" prepend-icon="mdi-receipt-text-outline">
          Comenzile mele
        </v-btn>
        <v-btn variant="text" :to="{ name: 'checkout' }" prepend-icon="mdi-cart-outline">
          Înapoi la Checkout
        </v-btn>
        <v-btn variant="text" :to="{ name: 'recipes' }">
          Meniu
        </v-btn>
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { getMyOrder } from "../services/orders.service";
import { createStripeCheckoutSession, markStripePaymentCancelled } from "../services/payments.service";
import {
  formatMoney,
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  getPaymentStatusMeta,
  shortOrderId,
} from "../utils/orderStatus";

const route = useRoute();
const orderId = computed(() => route.query.orderId || "");
const order = ref(null);
const loading = ref(false);
const retrying = ref(false);
const error = ref("");

const canRetryPayment = computed(() => {
  if (!orderId.value) return false;
  if (!order.value) return true;
  return (
    order.value.paymentMethod === "stripe_test" &&
    order.value.paymentStatus !== "PAID" &&
    order.value.status !== "CANCELLED"
  );
});

async function loadAndMarkCancel() {
  if (!orderId.value) return;

  loading.value = true;
  error.value = "";

  try {
    order.value = await markStripePaymentCancelled(orderId.value);
  } catch (e) {
    try {
      order.value = await getMyOrder(orderId.value);
    } catch {
      // păstrăm mesajul inițial
    }
    error.value = e?.message || "Nu s-a putut actualiza statusul plății.";
  } finally {
    loading.value = false;
  }
}

async function retryPayment() {
  if (!orderId.value) return;

  retrying.value = true;
  error.value = "";

  try {
    const session = await createStripeCheckoutSession(orderId.value);
    if (!session?.url) throw new Error("Stripe nu a returnat URL-ul de plată.");
    sessionStorage.setItem("calendiet.pendingStripeOrderId", orderId.value);
    window.location.href = session.url;
  } catch (e) {
    error.value = e?.message || "Nu s-a putut relua plata Stripe.";
  } finally {
    retrying.value = false;
  }
}

onMounted(loadAndMarkCancel);
</script>

<style scoped>
.payment-result-page {
  max-width: 820px;
}
</style>
