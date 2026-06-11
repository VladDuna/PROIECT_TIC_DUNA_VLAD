<template>
  <div class="cart-page mx-auto">
    <div class="d-flex flex-wrap align-center justify-space-between mb-6 ga-3">
      <div>
        <div class="text-h4 font-weight-bold">Coș</div>
        <div class="text-medium-emphasis">
          Verifică mesele și planurile selectate înainte de checkout.
        </div>
      </div>

      <div class="d-flex flex-wrap ga-2">
        <v-btn variant="tonal" :to="{ name: 'plans' }" prepend-icon="mdi-calendar-heart">
          Vezi planuri
        </v-btn>
        <v-btn variant="tonal" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">
          Înapoi la Meniu
        </v-btn>
      </div>
    </div>

    <v-card v-if="cart.isEmpty" rounded="xl" elevation="8" class="pa-8 text-center">
      <v-icon icon="mdi-cart-outline" size="60" class="mb-3" />
      <div class="text-h6 font-weight-bold mb-2">Coșul este gol</div>
      <div class="text-medium-emphasis mb-4">
        Mergi în Meniu pentru mese individuale sau în Planuri pentru pachete de 1/5/7 zile.
      </div>
      <div class="d-flex flex-wrap justify-center ga-2">
        <v-btn color="primary" variant="flat" :to="{ name: 'recipes' }" prepend-icon="mdi-silverware-fork-knife">
          Deschide Meniul
        </v-btn>
        <v-btn color="primary" variant="tonal" :to="{ name: 'plans' }" prepend-icon="mdi-calendar-heart">
          Deschide Planurile
        </v-btn>
      </div>
    </v-card>

    <template v-else>
      <v-alert
        v-if="!cart.isMinimumReached"
        type="warning"
        variant="tonal"
        class="mb-4"
      >
        Comandă sub pragul recomandat de {{ formatPrice(cart.minimumOrder) }}.
        Se aplică automat o taxă de comandă mică de {{ formatPrice(cart.smallOrderFee) }}.
        Taxele de livrare și serviciu se calculează separat, ca în platformele de food delivery.
      </v-alert>

      <v-row>
        <v-col cols="12" md="8">
          <v-card rounded="xl" elevation="8">
            <v-list lines="three">
              <template v-for="item in cart.items" :key="item.id">
                <v-list-item>
                  <template #prepend>
                    <v-avatar rounded="lg" size="72">
                      <v-img :src="item.imageUrl || fallback" cover />
                    </v-avatar>
                  </template>

                  <v-list-item-title class="font-weight-bold">
                    {{ item.name }}
                  </v-list-item-title>

                  <v-list-item-subtitle>
                    <div class="d-flex flex-wrap ga-2 mt-1">
                      <v-chip label size="x-small" :color="item.type === 'plan' ? 'primary' : undefined" variant="tonal">
                        {{ cartItemTypeLabel(item) }}
                      </v-chip>
                      <v-chip v-if="item.type === 'plan' && item.durationDays" label size="x-small" variant="tonal">
                        {{ item.durationDays }} {{ item.durationDays === 1 ? 'zi' : 'zile' }}
                      </v-chip>
                      <v-chip v-if="item.type === 'plan' && item.meta?.deliveryStartDate" label size="x-small" variant="tonal">
                        start {{ item.meta.deliveryStartDate }}
                      </v-chip>
                      <v-chip v-if="item.type === 'plan' && item.meta?.deliveryWindow" label size="x-small" variant="tonal">
                        {{ item.meta.deliveryWindow }}
                      </v-chip>
                      <v-chip v-if="item.meta?.isCustomPlan" label size="x-small" color="secondary" variant="tonal">
                        {{ item.meta?.previewMeals?.length || 0 }} mese alese
                      </v-chip>
                      <v-chip v-if="item.calories" label size="x-small" variant="tonal">
                        {{ item.calories }} kcal{{ item.type === 'plan' ? '/zi' : '' }}
                      </v-chip>
                      <v-chip v-if="item.protein" label size="x-small" variant="tonal">
                        P: {{ item.protein }}g
                      </v-chip>
                    </div>
                    <div v-if="item.meta?.isCustomPlan && item.meta?.previewMeals?.length" class="text-caption text-medium-emphasis mt-2">
                      {{ item.meta.previewMeals.map((meal) => meal.name).join(" · ") }}
                    </div>
                  </v-list-item-subtitle>

                  <template #append>
                    <div class="cart-actions">
                      <div class="font-weight-bold text-right">
                        {{ formatPrice(item.price) }}
                      </div>

                      <div class="d-flex align-center ga-1 mt-2">
                        <v-btn
                          icon="mdi-minus"
                          size="small"
                          variant="tonal"
                          @click="cart.decrease(item.id)"
                        />
                        <v-text-field
                          :model-value="item.quantity"
                          type="number"
                          density="compact"
                          variant="outlined"
                          hide-details
                          min="1"
                          class="qty-input"
                          @update:model-value="cart.updateQuantity(item.id, $event)"
                        />
                        <v-btn
                          icon="mdi-plus"
                          size="small"
                          variant="tonal"
                          @click="cart.increase(item.id)"
                        />
                      </div>

                      <div class="text-caption text-medium-emphasis text-right mt-1">
                        Linie: {{ formatPrice(item.price * item.quantity) }}
                      </div>

                      <v-btn
                        class="mt-1"
                        size="small"
                        color="error"
                        variant="text"
                        @click="cart.removeItem(item.id)"
                      >
                        Șterge
                      </v-btn>
                    </div>
                  </template>
                </v-list-item>
                <v-divider />
              </template>
            </v-list>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card rounded="xl" elevation="10" class="pa-4 summary-card">
            <div class="text-h6 font-weight-bold mb-3">Sumar comandă</div>

            <div class="d-flex justify-space-between mb-2">
              <span>Produse / pachete</span>
              <strong>{{ cart.totalItems }}</strong>
            </div>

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

            <div class="text-caption text-medium-emphasis mb-2">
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

            <div class="d-flex justify-space-between text-h6 mb-4">
              <span>Total de plată</span>
              <strong>{{ formatPrice(cart.total) }}</strong>
            </div>

            <v-btn
              color="primary"
              variant="flat"
              block
              size="large"
              :to="{ name: 'checkout' }"
              :disabled="cart.isEmpty"
            >
              Continuă către checkout
            </v-btn>

            <v-btn
              variant="text"
              color="error"
              block
              class="mt-2"
              @click="cart.clear()"
            >
              Golește coșul
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useCartStore } from "../stores/cart";

const cart = useCartStore();
const promoCode = ref("");
const promoLoading = ref(false);
const promoError = ref("");
const fallback = "https://picsum.photos/400/300?random=9";

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function cartItemTypeLabel(item) {
  if (item?.meta?.isCustomPlan) return "Plan personalizat";
  if (item?.type === "plan") return "Plan alimentar";
  return "Masă individuală";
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

onMounted(() => {
  cart.loadFromStorage();
  cart.loadPricingSettings();
});
</script>

<style scoped>
.cart-page {
  max-width: 1200px;
}

.cart-actions {
  min-width: 190px;
}

.qty-input {
  max-width: 72px;
}

.summary-card {
  position: sticky;
  top: 90px;
}
</style>
