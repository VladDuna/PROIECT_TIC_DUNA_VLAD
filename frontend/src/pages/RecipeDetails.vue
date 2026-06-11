<template>
  <div>
    <v-btn variant="text" icon="mdi-arrow-left" @click="$router.back()" />

    <v-alert v-if="addedMessage" type="success" variant="tonal" class="mb-4">
      {{ addedMessage }}
    </v-alert>

    <v-skeleton-loader v-if="loading" type="image, article" />

    <v-alert v-else-if="error" type="error" variant="tonal">
      {{ error }}
    </v-alert>

    <div v-else-if="recipe">
      <v-card class="mb-6" rounded="xl" elevation="8">
        <v-img
          :src="recipe.imageUrl || fallback"
          height="260"
          cover
        />
        <v-card-title class="text-h5 font-weight-bold d-flex flex-wrap align-center ga-3">
          <span>{{ recipe.name }}</span>
          <v-chip color="primary" variant="tonal" label>
            {{ formatPrice(getPrice(recipe)) }}
          </v-chip>
        </v-card-title>

        <v-card-text>
          <div class="d-flex flex-wrap ga-2 mb-3">
            <v-chip v-for="t in (recipe.mealTypes || [])" :key="t" size="small" label>
              {{ labelMeal(t) }}
            </v-chip>
          </div>

          <div class="text-body-1 mb-4">
            {{ recipe.description || "Fără descriere." }}
          </div>

          <v-divider class="my-4" />

          <div class="text-subtitle-1 font-weight-bold mb-2">Macronutrienți</div>
          <div class="d-flex flex-wrap ga-3">
            <v-chip label>Calorii: {{ recipe.calories ?? 0 }}</v-chip>
            <v-chip label>Proteine: {{ recipe.protein ?? 0 }}g</v-chip>
            <v-chip label>Carbo: {{ recipe.carbs ?? 0 }}g</v-chip>
            <v-chip label>Fibre: {{ recipe.fiber ?? 0 }}g</v-chip>
          </div>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
          <v-btn color="primary" variant="flat" prepend-icon="mdi-cart-plus" @click="addToCart">
            Adaugă în coș
          </v-btn>
          <v-btn variant="tonal" :to="{ name: 'cart' }" prepend-icon="mdi-cart-outline">
            Vezi coșul
          </v-btn>
        </v-card-actions>
      </v-card>

      <v-row>
        <v-col cols="12" md="5">
          <v-card rounded="xl" elevation="6">
            <v-card-title class="font-weight-bold">Ingrediente</v-card-title>
            <v-card-text>
              <v-list density="compact">
                <v-list-item
                  v-for="(ing, idx) in (recipe.ingredients || [])"
                  :key="idx"
                  :title="ing"
                />
                <div v-if="!(recipe.ingredients || []).length" class="text-medium-emphasis">
                  Nu sunt ingrediente introduse.
                </div>
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" md="7">
          <v-card rounded="xl" elevation="6">
            <v-card-title class="font-weight-bold">Pași de preparare</v-card-title>
            <v-card-text>
              <v-timeline density="compact" align="start">
                <v-timeline-item
                  v-for="(step, idx) in (recipe.steps || [])"
                  :key="idx"
                  dot-color="primary"
                  size="small"
                >
                  <div class="text-body-2">{{ step }}</div>
                </v-timeline-item>
              </v-timeline>

              <div v-if="!(recipe.steps || []).length" class="text-medium-emphasis">
                Nu sunt pași introduși.
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <v-alert v-else type="warning" variant="tonal">
      Masa nu există.
    </v-alert>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { getRecipe } from "../services/recipes.service";
import { useCartStore } from "../stores/cart";

const route = useRoute();
const cart = useCartStore();

const loading = ref(true);
const error = ref("");
const recipe = ref(null);
const addedMessage = ref("");

const fallback = "https://picsum.photos/1200/600?random=7";

function labelMeal(t) {
  if (t === "breakfast") return "Mic dejun";
  if (t === "lunch") return "Prânz";
  if (t === "dinner") return "Cină";
  return t;
}

function getPrice(meal) {
  return Number(meal?.price ?? meal?.priceRon ?? meal?.priceLei ?? 0);
}

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

function addToCart() {
  if (!recipe.value) return;
  cart.addItem(recipe.value, 1);
  addedMessage.value = `„${recipe.value.name}” a fost adăugată în coș.`;
  setTimeout(() => {
    addedMessage.value = "";
  }, 1800);
}

onMounted(async () => {
  loading.value = true;
  error.value = "";
  cart.loadFromStorage();

  try {
    recipe.value = await getRecipe(route.params.id);
  } catch (e) {
    error.value = e?.message || "Eroare la încărcarea mesei.";
  } finally {
    loading.value = false;
  }
});
</script>
