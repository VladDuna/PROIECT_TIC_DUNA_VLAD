<template>
  <div class="payment-result-page mx-auto">
    <v-card rounded="xl" elevation="10" class="pa-6 text-center">
      <v-icon
        :icon="isPaid ? 'mdi-credit-card-check-outline' : 'mdi-credit-card-clock-outline'"
        size="72"
        :color="isPaid ? 'success' : 'warning'"
        class="mb-3"
      />
      <div class="text-h4 font-weight-bold mb-2">
        {{ isPaid ? 'Plată confirmată' : 'Se verifică plata' }}
      </div>
      <div class="text-medium-emphasis mb-5">
        {{ isPaid
          ? 'Plata Stripe test mode a fost confirmată, iar comanda a fost actualizată.'
          : 'Verificăm sesiunea Stripe și actualizăm statusul comenzii în Firestore.' }}
      </div>

      <v-alert v-if="loading" type="info" variant="tonal" class="mb-4 text-left">
        Se verifică sesiunea Stripe. Poți da refresh fără să dublezi comanda.
      </v-alert>

      <v-alert v-if="error" type="error" variant="tonal" class="mb-4 text-left">
        {{ error }}
      </v-alert>

      <v-alert v-if="isPaid" type="success" variant="tonal" class="mb-4 text-left">
        Coșul a fost golit doar după confirmarea plății. Comanda apare acum în istoricul tău cu status de plată
        <strong>Plătită</strong>.
      </v-alert>

      <v-card v-if="paymentInfo" rounded="lg" variant="tonal" class="pa-4 mb-5 text-left">
        <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-3">
          <div>
            <div class="text-subtitle-1 font-weight-bold">
              Comandă #{{ shortOrderId(paymentInfo.orderId) }}
            </div>
            <div class="text-body-2 text-medium-emphasis">
              Sesiune Stripe: {{ paymentInfo.sessionId }}
            </div>
          </div>

          <div class="d-flex flex-wrap ga-2">
            <v-chip
              label
              :color="isPaid ? 'success' : 'warning'"
              variant="flat"
            >
              {{ isPaid ? 'Plătită' : paymentInfo.paymentStatus || 'În verificare' }}
            </v-chip>
            <v-chip v-if="paymentInfo.order" label :color="getOrderStatusMeta(paymentInfo.order.status).color" variant="tonal">
              {{ formatOrderStatus(paymentInfo.order.status) }}
            </v-chip>
          </div>
        </div>

        <template v-if="paymentInfo.order">
          <v-row>
            <v-col cols="12" md="6">
              <div class="text-body-2 mb-2">
                <strong>Total:</strong> {{ formatMoney(paymentInfo.order.total) }}
              </div>
              <div class="text-body-2 mb-2">
                <strong>Status comandă:</strong> {{ formatOrderStatus(paymentInfo.order.status) }}
              </div>
              <div class="text-body-2 mb-2">
                <strong>Status plată:</strong> {{ formatPaymentStatus(paymentInfo.order.paymentStatus) }}
              </div>
            </v-col>
            <v-col cols="12" md="6">
              <div class="text-body-2 mb-2">
                <strong>Metodă plată:</strong> {{ formatPaymentMethod(paymentInfo.order.paymentMethod) }}
              </div>
              <div class="text-body-2 mb-2">
                <strong>Provider:</strong> {{ paymentInfo.order.paymentProvider || 'stripe' }}
              </div>
              <div class="text-body-2 text-medium-emphasis">
                Produse: {{ formatOrderItems(paymentInfo.order.items) }}
              </div>
            </v-col>
          </v-row>
        </template>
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
import { getStripeCheckoutSession } from "../services/payments.service";
import { useCartStore } from "../stores/cart";
import {
  formatMoney,
  formatOrderStatus,
  formatPaymentMethod,
  formatPaymentStatus,
  getOrderStatusMeta,
  shortOrderId,
} from "../utils/orderStatus";

const route = useRoute();
const cart = useCartStore();

const loading = ref(false);
const error = ref("");
const paymentInfo = ref(null);

const isPaid = computed(() => {
  return paymentInfo.value?.paymentStatus === "paid" || paymentInfo.value?.order?.paymentStatus === "PAID";
});

function formatOrderItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) return "—";
  return items.map((item) => `${item.quantity || 1} × ${item.name}`).join(", ");
}

async function verifyPayment() {
  const sessionId = route.query.session_id;
  if (!sessionId) {
    error.value = "Lipsește session_id din URL. Nu pot verifica plata.";
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    const result = await getStripeCheckoutSession(sessionId);
    paymentInfo.value = result;

    if (result.paymentStatus === "paid" || result.order?.paymentStatus === "PAID") {
      cart.clear();
      sessionStorage.removeItem("calendiet.pendingStripeOrderId");
    }
  } catch (e) {
    error.value = e?.message || "Nu s-a putut verifica plata Stripe.";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  cart.loadFromStorage();
  verifyPayment();
});
</script>

<style scoped>
.payment-result-page {
  max-width: 860px;
}
</style>
