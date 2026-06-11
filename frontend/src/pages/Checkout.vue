<template>
  <div class="checkout-page mx-auto">
    <div class="mb-6">
      <div class="text-h4 font-weight-bold">Checkout</div>
      <div class="text-medium-emphasis">
        Completează datele de livrare și plasează comanda.
      </div>
    </div>

    <v-alert v-if="cart.isEmpty && !success" type="info" variant="tonal" class="mb-4">
      Coșul este gol. Nu poți plasa o comandă fără produse.
    </v-alert>

    <v-alert v-if="isReorderCheckout" type="info" variant="tonal" class="mb-4">
      Am adăugat din nou produsele din comanda selectată. Verifică datele de livrare și finalizează checkout-ul.
    </v-alert>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4">
      {{ error }}
    </v-alert>

    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">
      {{ success }}
    </v-alert>

    <v-row>
      <v-col cols="12" md="8">
        <v-card rounded="xl" elevation="8">
          <v-card-title class="font-weight-bold">Date livrare</v-card-title>
          <v-card-subtitle>
            Câmpurile marcate cu * sunt obligatorii. Pentru plata online Stripe se folosește test mode.
          </v-card-subtitle>

          <v-card-text>
            <v-form @submit.prevent="submitOrder">
              <v-alert
                v-if="savedAddresses.length > 0"
                type="info"
                variant="tonal"
                density="comfortable"
                class="mb-4"
                rounded="lg"
              >
                Ai adrese salvate în profil. Alege una pentru completarea automată a câmpurilor de livrare.
              </v-alert>

              <v-row>
                <v-col v-if="savedAddresses.length > 0" cols="12">
                  <v-select
                    v-model="selectedAddressId"
                    :items="savedAddressItems"
                    label="Adrese salvate"
                    variant="outlined"
                    clearable
                    @update:model-value="applySelectedAddress"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="form.name" label="Nume complet *" variant="outlined" autocomplete="name" />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="form.phone" label="Telefon *" variant="outlined" autocomplete="tel" />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="form.email" label="Email *" variant="outlined" autocomplete="email" />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="form.deliveryDate"
                    type="date"
                    :min="todayISO()"
                    label="Dată livrare *"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="form.city" label="Oraș / Sector *" variant="outlined" />
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field v-model="form.street" label="Adresă livrare *" variant="outlined" />
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model="form.addressDetails"
                    label="Detalii adresă / observații curier"
                    rows="3"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <v-select
                    v-model="form.paymentMethod"
                    :items="paymentMethods"
                    label="Metodă plată *"
                    variant="outlined"
                  />

              <v-alert
                v-if="form.paymentMethod === 'stripe_test'"
                type="info"
                variant="tonal"
                density="comfortable"
                class="mt-3"
                rounded="lg"
              >
                Plata se face prin Stripe Checkout în test mode. După plasarea comenzii vei fi redirecționat pe pagina Stripe.
              </v-alert>
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model="form.notes"
                    label="Observații comandă (opțional)"
                    rows="2"
                    variant="outlined"
                  />
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0">
            <v-btn variant="tonal" :to="{ name: 'cart' }">Înapoi la coș</v-btn>
            <v-spacer />
            <v-btn
              color="primary"
              variant="flat"
              size="large"
              :loading="saving"
              :disabled="cart.isEmpty || saving"
              @click="submitOrder"
            >
              {{ form.paymentMethod === "stripe_test" ? "Continuă către Stripe" : "Plasează comanda" }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card rounded="xl" elevation="10" class="pa-4 summary-card">
          <div class="text-h6 font-weight-bold mb-3">Sumar comandă</div>

          <div v-if="cart.isEmpty" class="text-medium-emphasis">
            Nu există produse în coș.
          </div>

          <template v-else>
            <div v-for="item in cart.items" :key="item.id" class="mb-3">
              <div class="d-flex justify-space-between ga-3">
                <span>
                  {{ item.quantity }} × {{ item.name }}
                  <v-chip class="ml-1" size="x-small" label variant="tonal">
                    {{ checkoutItemTypeLabel(item) }}
                  </v-chip>
                </span>
                <strong>{{ formatPrice(item.price * item.quantity) }}</strong>
              </div>
            </div>

            <v-divider class="my-3" />

            <div class="d-flex justify-space-between mb-2">
              <span>Subtotal produse</span>
              <strong>{{ formatPrice(cart.subtotal) }}</strong>
            </div>

            <div v-if="cart.smallOrderFee > 0" class="d-flex justify-space-between mb-2 text-warning">
              <span>Taxă comandă mică</span>
              <strong>{{ formatPrice(cart.smallOrderFee) }}</strong>
            </div>

            <div class="d-flex justify-space-between mb-2">
              <span>Taxă serviciu</span>
              <strong>{{ formatPrice(cart.serviceFee) }}</strong>
            </div>

            <div class="d-flex justify-space-between mb-2">
              <span>Taxă ambalare</span>
              <strong>{{ formatPrice(cart.packagingFee) }}</strong>
            </div>

            <div v-if="cart.weatherFee > 0" class="d-flex justify-space-between mb-2">
              <span>Taxă condiții speciale</span>
              <strong>{{ formatPrice(cart.weatherFee) }}</strong>
            </div>

            <div class="d-flex justify-space-between mb-2">
              <span>Taxă livrare</span>
              <strong>{{ cart.deliveryFee === 0 ? "Gratuită" : formatPrice(cart.deliveryFee) }}</strong>
            </div>

            <div class="text-caption text-medium-emphasis mb-3">
              {{ cart.deliveryFeeLabel }}. Livrare gratuită de la {{ formatPrice(cart.freeDeliveryThreshold) }}.
              <template v-if="cart.freeDeliveryRemaining > 0">
                Mai adaugă {{ formatPrice(cart.freeDeliveryRemaining) }} pentru livrare gratuită.
              </template>
            </div>

            <v-card variant="tonal" rounded="lg" class="pa-3 my-3">
              <div class="text-subtitle-2 font-weight-bold mb-2">Cod promoțional</div>

              <div v-if="cart.appliedPromo?.code" class="d-flex align-center justify-space-between ga-2">
                <div>
                  <v-chip color="success" label size="small" prepend-icon="mdi-ticket-percent-outline">
                    {{ cart.appliedPromo.code }}
                  </v-chip>
                  <div class="text-caption text-medium-emphasis mt-1">
                    {{ cart.appliedPromo.description || 'Reducere aplicată.' }}
                  </div>
                </div>
                <v-btn size="small" variant="text" color="error" @click="cart.removePromoCode()">
                  Elimină
                </v-btn>
              </div>

              <div v-else class="d-flex ga-2">
                <v-text-field
                  v-model="promoCode"
                  label="Cod promo"
                  density="compact"
                  variant="outlined"
                  hide-details
                  @keydown.enter.prevent="applyPromo"
                />
                <v-btn color="primary" variant="flat" :loading="promoLoading" @click="applyPromo">
                  Aplică
                </v-btn>
              </div>

              <v-alert v-if="promoError" type="error" variant="tonal" density="compact" class="mt-2">
                {{ promoError }}
              </v-alert>
            </v-card>

            <div v-if="cart.promoDiscount > 0" class="d-flex justify-space-between mb-2 text-success">
              <span>Reducere promo</span>
              <strong>-{{ formatPrice(cart.promoDiscount) }}</strong>
            </div>

            <v-divider class="my-3" />

            <div class="d-flex justify-space-between text-h6">
              <span>Total de plată</span>
              <strong>{{ formatPrice(cart.total) }}</strong>
            </div>

            <v-alert
              v-if="!cart.isMinimumReached"
              type="warning"
              variant="tonal"
              density="compact"
              class="mt-4"
            >
              Subtotalul este sub {{ formatPrice(cart.minimumOrder) }}. Am adăugat taxa de comandă mică de {{ formatPrice(cart.smallOrderFee) }}.
              Taxele de serviciu, ambalare și livrare sunt calculate separat.
            </v-alert>

            <v-btn
              class="mt-4"
              variant="tonal"
              block
              prepend-icon="mdi-cart-outline"
              :to="{ name: 'cart' }"
            >
              Înapoi la coș pentru modificări
            </v-btn>
          </template>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useCartStore } from "../stores/cart";
import { createOrder } from "../services/orders.service";
import { createStripeCheckoutSession } from "../services/payments.service";
import { getMe } from "../services/users.service";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();

const saving = ref(false);
const error = ref("");
const success = ref("");
const promoCode = ref("");
const promoLoading = ref(false);
const promoError = ref("");
const savedAddresses = ref([]);
const selectedAddressId = ref(null);
const isReorderCheckout = computed(() => Boolean(route.query?.reorder));

const paymentMethods = [
  { title: "Numerar la livrare", value: "cash" },
  { title: "Card la livrare", value: "card_on_delivery" },
  { title: "Online mock", value: "online_mock" },
  { title: "Stripe test mode", value: "stripe_test" },
];

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function tomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const form = reactive({
  name: "",
  phone: "",
  email: "",
  city: "București",
  street: "",
  addressDetails: "",
  deliveryDate: tomorrowISO(),
  paymentMethod: "cash",
  notes: "",
});

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function checkoutItemTypeLabel(item) {
  if (item?.meta?.isCustomPlan) return "Plan personalizat";
  if (item?.type === "plan") return "Plan";
  return "Masă";
}

const savedAddressItems = computed(() => {
  return savedAddresses.value.map((address) => ({
    title: `${address.label || "Adresă"} · ${address.city || ""}, ${address.street || ""}`,
    value: address.id,
  }));
});

function applyAddress(address) {
  if (!address) return;
  form.name = address.recipientName || form.name;
  form.phone = address.phone || form.phone;
  form.city = address.city || form.city;
  form.street = address.street || form.street;
  form.addressDetails = address.details || "";
}

function applySelectedAddress(id) {
  if (!id) return;
  const address = savedAddresses.value.find((item) => item.id === id);
  applyAddress(address);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function isValidPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 10;
}

function isPastDate(value) {
  if (!value) return false;
  return value < todayISO();
}


async function applyPromo() {
  promoError.value = "";
  promoLoading.value = true;

  try {
    await cart.applyPromoCode(promoCode.value);
    promoCode.value = "";
  } catch (e) {
    promoError.value = e?.message || "Codul promoțional nu a putut fi aplicat.";
  } finally {
    promoLoading.value = false;
  }
}

function validate() {
  if (cart.isEmpty) return "Coșul este gol.";
  if (!form.name.trim() || form.name.trim().length < 2) return "Completează numele complet.";
  if (!isValidPhone(form.phone)) return "Telefonul trebuie să conțină cel puțin 10 cifre.";
  if (!isValidEmail(form.email)) return "Completează un email valid.";
  if (!form.city.trim()) return "Completează orașul sau sectorul.";
  if (!form.street.trim() || form.street.trim().length < 3) return "Completează adresa de livrare.";
  if (!form.deliveryDate) return "Alege data livrării.";
  if (isPastDate(form.deliveryDate)) return "Data livrării nu poate fi în trecut.";
  if (!form.paymentMethod) return "Alege metoda de plată.";
  return "";
}

async function submitOrder() {
  error.value = validate();
  success.value = "";
  if (error.value) return;

  saving.value = true;
  let createdOrderId = "";

  try {
    const result = await createOrder({
      items: cart.items,
      total: cart.total,
      pricing: cart.priceBreakdown,
      promoCode: cart.appliedPromo?.code || "",
      subtotal: cart.subtotal,
      smallOrderFee: cart.smallOrderFee,
      serviceFee: cart.serviceFee,
      packagingFee: cart.packagingFee,
      weatherFee: cart.weatherFee,
      deliveryFee: cart.deliveryFee,
      deliveryDate: form.deliveryDate,
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim(),
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      },
      address: {
        city: form.city.trim(),
        street: form.street.trim(),
        details: form.addressDetails.trim(),
      },
    });

    createdOrderId = result.id;

    if (form.paymentMethod === "stripe_test") {
      success.value = "Comanda a fost salvată. Se inițializează plata Stripe test mode...";
      sessionStorage.setItem("calendiet.pendingStripeOrderId", result.id);

      const session = await createStripeCheckoutSession(result.id);

      if (!session?.url) {
        throw new Error("Stripe nu a returnat URL-ul de plată.");
      }

      window.location.href = session.url;
      return;
    }

    cart.clear();
    sessionStorage.removeItem("calendiet.pendingStripeOrderId");
    success.value = `Comanda a fost plasată cu succes. Status: ${result.status || "PENDING"}.`;

    setTimeout(() => {
      router.push({
        name: "orderSuccess",
        params: { id: result.id },
        query: { status: result.status || "PENDING" },
      });
    }, 700);
  } catch (e) {
    const baseMessage = e?.message || "Eroare la plasarea comenzii.";
    if (form.paymentMethod === "stripe_test" && createdOrderId) {
      error.value = `${baseMessage} Comanda a ramas salvata la Comenzile mele si plata poate fi reincercata de acolo.`;
    } else {
      error.value = baseMessage;
    }
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  cart.loadFromStorage();
  cart.loadPricingSettings();
  form.email = auth.user?.email || "";

  try {
    const me = await getMe();
    const addresses = Array.isArray(me?.addresses) ? me.addresses : [];
    savedAddresses.value = addresses;

    const defaultAddress =
      addresses.find((address) => address.id === me?.defaultAddressId) ||
      addresses.find((address) => address.isDefault) ||
      addresses[0];

    if (defaultAddress) {
      selectedAddressId.value = defaultAddress.id;
      applyAddress(defaultAddress);
    }
  } catch {
    // nu blocăm checkout-ul dacă profilul/adresele nu se pot încărca
  }
});
</script>

<style scoped>
.checkout-page {
  max-width: 1200px;
}

.summary-card {
  position: sticky;
  top: 90px;
}
</style>
