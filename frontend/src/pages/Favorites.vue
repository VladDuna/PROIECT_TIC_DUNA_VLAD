<template>
  <div>
    <div class="text-h4 font-weight-bold mb-2">Mese favorite</div>
    <div class="text-medium-emphasis mb-6">
      Lista ta de mese salvate din Meniu.
    </div>

    <v-alert v-if="recipesStore.loading" type="info" variant="tonal">
      Se încarcă mesele...
    </v-alert>

    <v-alert v-else-if="!auth.favorites?.length" type="info" variant="tonal">
      Nu ai mese favorite încă. Mergi la Meniu și apasă pe ⭐.
    </v-alert>

    <v-row v-else>
      <v-col v-for="r in favoriteRecipes" :key="r.id" cols="12" sm="6" md="4">
        <v-card
          rounded="xl"
          elevation="8"
          class="hover-card position-relative"
          @click="go(r.id)"
        >
          <v-img :src="r.imageUrl || fallback" height="170" cover />

          <!-- REMOVE FROM FAVORITES -->
          <v-btn
            icon
            variant="text"
            class="fav-btn"
            @click.stop="removeFromFav(r.id)"
            aria-label="Remove from favorites"
          >
            <v-icon>mdi-star</v-icon>
          </v-btn>

          <v-card-title class="font-weight-bold">{{ r.name }}</v-card-title>

          <v-card-text class="d-flex flex-wrap ga-2">
            <v-chip label size="small">Cal: {{ r.calories ?? 0 }}</v-chip>
            <v-chip label size="small">P: {{ r.protein ?? 0 }}</v-chip>
            <v-chip label size="small">C: {{ r.carbs ?? 0 }}</v-chip>
            <v-chip label size="small">F: {{ r.fiber ?? 0 }}</v-chip>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col v-if="favoriteRecipes.length === 0" cols="12">
        <v-alert type="warning" variant="tonal">
          Ai favorite salvate, dar unele mese nu mai există în baza de date.
        </v-alert>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useRecipesStore } from "../stores/recipes";

const router = useRouter();
const auth = useAuthStore();
const recipesStore = useRecipesStore();

const fallback = "https://picsum.photos/800/500?random=11";

onMounted(async () => {
  await recipesStore.load();
});

const favoriteRecipes = computed(() => {
  const favIds = auth.favorites || [];
  return recipesStore.items.filter((r) => favIds.includes(r.id));
});

function go(id) {
  router.push({ name: "recipeDetails", params: { id } });
}

async function removeFromFav(recipeId) {
  try {
    // În store ai deja arrayRemove + update local state
    await auth.removeFavorite(recipeId);
    // UI se actualizează automat, pentru că favoriteRecipes depinde de auth.favorites
  } catch (e) {
    console.error("Remove favorite failed:", e);
  }
}
</script>

<style scoped>
.hover-card { cursor: pointer; transition: transform .15s ease; }
.hover-card:hover { transform: translateY(-2px); }

.fav-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
}
</style>
