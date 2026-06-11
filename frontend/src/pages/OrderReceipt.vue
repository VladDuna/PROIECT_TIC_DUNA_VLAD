<template>
  <div class="receipt-page mx-auto">
    <div class="no-print d-flex flex-wrap align-center justify-space-between ga-3 mb-6">
      <div>
        <div class="text-h4 font-weight-bold">Document comandă</div>
        <div class="text-medium-emphasis">
          Document de comandă CalenDiet cu sumarul produselor, taxelor și plății.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" prepend-icon="mdi-arrow-left" :to="{ name: 'orders' }">
          Înapoi la comenzi
        </v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-printer" :disabled="!order" @click="printPage">
          Printează / Salvează PDF
        </v-btn>
      </div>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4 no-print">
      {{ error }}
    </v-alert>

    <div v-if="loading" class="text-center text-medium-emphasis py-10 no-print">
      Se încarcă documentul...
    </div>

    <v-card v-else-if="!order" rounded="xl" elevation="8" class="pa-8 text-center no-print">
      <v-icon icon="mdi-file-document-alert-outline" size="56" class="mb-3" />
      <div class="text-h6 font-weight-bold mb-2">Comanda nu a fost găsită</div>
      <v-btn color="primary" variant="flat" :to="{ name: 'orders' }">Vezi comenzile mele</v-btn>
    </v-card>

    <v-card v-else rounded="xl" elevation="8" class="receipt-sheet">
      <div class="receipt-header">
        <div>
          <div class="brand-line">CalenDiet</div>
          <div class="text-body-2 text-medium-emphasis">Meal delivery personalizat</div>
          <div class="text-caption text-medium-emphasis mt-1">Document comandă CalenDiet</div>
        </div>
        <div class="text-right">
          <div class="text-h6 font-weight-bold">Receipt mock</div>
          <div class="text-body-2">Nr. {{ receiptNumber }}</div>
          <div class="text-body-2">Data: {{ formatDate(order.createdAt) }}</div>
        </div>
      </div>

      <v-divider class="my-5" />

      <v-alert type="warning" variant="tonal" class="mb-5 no-print" density="comfortable">
        Acest document centralizează detaliile comenzii și poate fi folosit pentru verificarea produselor, taxelor și statusului plății.
      </v-alert>

      <v-row>
        <v-col cols="12" md="6">
          <div class="section-title">Furnizor</div>
          <div class="text-body-2">
            <strong>CalenDiet Demo SRL</strong><br />
            București, România<br />
            CUI: DEMO123456<br />
            Email: contact@calendiet.ro
          </div>
        </v-col>
        <v-col cols="12" md="6">
          <div class="section-title">Client</div>
          <div class="text-body-2">
            <strong>{{ order.customer?.name || 'Client' }}</strong><br />
            {{ order.customer?.email || '—' }}<br />
            {{ order.customer?.phone || '—' }}<br />
            {{ order.address?.city || '—' }}, {{ order.address?.street || '—' }}
          </div>
        </v-col>
      </v-row>

      <v-divider class="my-5" />

      <div class="d-flex flex-wrap ga-2 mb-4">
        <v-chip label variant="tonal">Comandă #{{ shortId(order.id) }}</v-chip>
        <v-chip label :color="order.status === 'CANCELLED' ? 'error' : 'success'" variant="tonal">{{ order.status || 'PENDING' }}</v-chip>
        <v-chip label :color="order.paymentStatus === 'PAID' ? 'success' : 'warning'" variant="tonal">{{ order.paymentStatus || 'UNPAID' }}</v-chip>
        <v-chip label variant="tonal">Livrare: {{ order.deliveryDate || '—' }}</v-chip>
      </div>

      <v-table density="comfortable" class="receipt-table">
        <thead>
          <tr>
            <th>Produs</th>
            <th>Tip</th>
            <th class="text-right">Cantitate</th>
            <th class="text-right">Preț</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in order.items || []" :key="item.id || item.name">
            <td>
              <strong>{{ item.name }}</strong>
              <div v-if="item.meta?.deliveryWindow" class="text-caption text-medium-emphasis">
                Interval: {{ item.meta.deliveryWindow }}
              </div>
            </td>
            <td>{{ item.type === 'plan' ? 'Plan alimentar' : 'Masă' }}</td>
            <td class="text-right">{{ item.quantity || 1 }}</td>
            <td class="text-right">{{ money(item.price) }}</td>
            <td class="text-right">{{ money(Number(item.price || 0) * Number(item.quantity || 1)) }}</td>
          </tr>
        </tbody>
      </v-table>

      <div class="totals-box mt-5">
        <div class="d-flex justify-space-between mb-2">
          <span>Subtotal produse</span>
          <strong>{{ money(orderSubtotal(order)) }}</strong>
        </div>
        <div v-if="orderSmallOrderFee(order) > 0" class="d-flex justify-space-between mb-2">
          <span>Taxă comandă mică</span>
          <strong>{{ money(orderSmallOrderFee(order)) }}</strong>
        </div>
        <div class="d-flex justify-space-between mb-2 text-medium-emphasis">
          <span>Taxă serviciu</span>
          <span>{{ money(orderServiceFee(order)) }}</span>
        </div>
        <div class="d-flex justify-space-between mb-2 text-medium-emphasis">
          <span>Taxă ambalare</span>
          <span>{{ money(orderPackagingFee(order)) }}</span>
        </div>
        <div v-if="orderWeatherFee(order) > 0" class="d-flex justify-space-between mb-2 text-medium-emphasis">
          <span>Taxă condiții speciale</span>
          <span>{{ money(orderWeatherFee(order)) }}</span>
        </div>
        <div class="d-flex justify-space-between mb-2 text-medium-emphasis">
          <span>Taxă livrare</span>
          <span>{{ orderDeliveryFee(order) === 0 ? 'Gratuită' : money(orderDeliveryFee(order)) }}</span>
        </div>
        <div v-if="orderPromoDiscount(order) > 0" class="d-flex justify-space-between mb-2 text-success">
          <span>Reducere promo <template v-if="order.promoCode">({{ order.promoCode }})</template></span>
          <strong>-{{ money(orderPromoDiscount(order)) }}</strong>
        </div>
        <v-divider class="my-2" />
        <div class="d-flex justify-space-between text-h6 font-weight-bold">
          <span>Total</span>
          <span>{{ money(orderTotal(order)) }}</span>
        </div>
      </div>

      <v-divider class="my-5" />

      <div class="text-body-2 text-medium-emphasis">
        Metodă plată: <strong>{{ paymentLabel(order.paymentMethod) }}</strong><br />
        Provider: <strong>{{ order.paymentProvider || (order.paymentMethod === 'stripe_test' ? 'stripe' : 'manual') }}</strong><br />
        Observații client: {{ order.notes || '—' }}
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { getMyOrder } from "../services/orders.service";

const route = useRoute();
const order = ref(null);
const loading = ref(false);
const error = ref("");

const receiptNumber = computed(() => {
  if (!order.value?.id) return "—";
  return `CD-${String(order.value.id).slice(0, 8).toUpperCase()}`;
});

function shortId(id) {
  return id ? String(id).slice(0, 8) : "—";
}

function money(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function orderSubtotal(value) {
  if (Number.isFinite(Number(value?.subtotal))) return Number(value.subtotal);
  if (Number.isFinite(Number(value?.pricing?.subtotal))) return Number(value.pricing.subtotal);
  const itemsTotal = Array.isArray(value?.items)
    ? value.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0)
    : 0;
  return itemsTotal || Number(value?.total || 0);
}

function orderSmallOrderFee(value) {
  return Number(value?.smallOrderFee ?? value?.pricing?.smallOrderFee ?? 0);
}

function orderServiceFee(value) {
  return Number(value?.serviceFee ?? value?.pricing?.serviceFee ?? 0);
}

function orderPackagingFee(value) {
  return Number(value?.packagingFee ?? value?.pricing?.packagingFee ?? 0);
}

function orderWeatherFee(value) {
  return Number(value?.weatherFee ?? value?.pricing?.weatherFee ?? 0);
}

function orderDeliveryFee(value) {
  return Number(value?.deliveryFee ?? value?.pricing?.deliveryFee ?? 0);
}

function orderPromoDiscount(value) {
  return Number(value?.promoDiscount ?? value?.pricing?.promoDiscount ?? 0);
}

function orderTotal(value) {
  return Number(
    value?.total ??
      orderSubtotal(value) +
        orderSmallOrderFee(value) +
        orderServiceFee(value) +
        orderPackagingFee(value) +
        orderWeatherFee(value) +
        orderDeliveryFee(value)
  );
}

function paymentLabel(value) {
  if (value === "stripe_test") return "Stripe test mode";
  if (value === "cash") return "Numerar la livrare";
  if (value === "card_on_delivery") return "Card la livrare";
  if (value === "online_mock") return "Online mock";
  return value || "—";
}

function formatDate(value) {
  if (!value) return "—";
  if (value._seconds) return new Date(value._seconds * 1000).toLocaleString("ro-RO");
  if (value.seconds) return new Date(value.seconds * 1000).toLocaleString("ro-RO");
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("ro-RO");
}

function printPage() {
  window.print();
}

async function loadOrder() {
  loading.value = true;
  error.value = "";
  try {
    order.value = await getMyOrder(route.params.id);
  } catch (e) {
    error.value = e?.message || "Nu s-a putut încărca documentul comenzii.";
    order.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(loadOrder);
</script>

<style scoped>
.receipt-page {
  max-width: 980px;
}

.receipt-sheet {
  padding: clamp(20px, 4vw, 44px);
  background: rgba(255, 255, 255, 0.965) !important;
  color: #172018 !important;
}

.receipt-header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.brand-line {
  font-size: 2rem;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.section-title {
  font-weight: 800;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.78rem;
  color: #4d6252;
}

.totals-box {
  margin-left: auto;
  max-width: 340px;
  padding: 18px;
  border-radius: 18px;
  background: rgba(20, 35, 24, 0.06);
}

@media print {
  .no-print,
  .v-app-bar {
    display: none !important;
  }

  .receipt-page {
    max-width: none;
  }

  .receipt-sheet {
    box-shadow: none !important;
    border-radius: 0 !important;
  }
}
</style>
