<template>
  <v-card class="meal-card" rounded="xl" elevation="10">
    <v-card-title class="text-h5 font-weight-bold text-center">
      {{ title }}
    </v-card-title>

    <v-card-text class="pt-2">
      <v-alert v-if="items.length === 0" type="info" variant="tonal">
        Nu există mese pentru această categorie.
      </v-alert>

      <v-slide-group v-else show-arrows class="justify-center">
        <v-slide-group-item
          v-for="r in items"
          :key="r.id"
          v-slot="{ isSelected, toggle }"
        >
          <v-card
            class="recipe-tile mx-2"
            rounded="xl"
            elevation="8"
            :class="{ selected: isSelected || modelValue === r.id }"
            @click="select(r.id, toggle)"
          >
            <v-img :src="r.imageUrl || fallback" height="130" cover />

            <v-card-title class="text-subtitle-1 font-weight-bold text-center">
              {{ r.name }}
            </v-card-title>

            <v-card-text class="d-flex flex-wrap justify-center ga-2 pb-4">
              <v-chip label size="x-small">Cal: {{ r.calories ?? 0 }}</v-chip>
              <v-chip label size="x-small">P: {{ r.protein ?? 0 }}</v-chip>
              <v-chip label size="x-small">C: {{ r.carbs ?? 0 }}</v-chip>
              <v-chip label size="x-small">F: {{ r.fiber ?? 0 }}</v-chip>
            </v-card-text>
          </v-card>
        </v-slide-group-item>
      </v-slide-group>
    </v-card-text>
  </v-card>
</template>

<script setup>
const props = defineProps({
  title: { type: String, required: true },
  items: { type: Array, default: () => [] },
  modelValue: { type: [String, null], default: null },
});

const emit = defineEmits(["update:modelValue"]);
const fallback = "https://picsum.photos/800/500?random=33";

function select(id, toggleFn) {
  emit("update:modelValue", id);
  if (typeof toggleFn === "function") toggleFn();
}
</script>

<style scoped>
.meal-card {
  margin-bottom: 22px;
  padding: 8px;
}
.recipe-tile {
  width: 260px;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.recipe-tile:hover { transform: translateY(-2px); }
.selected { outline: 2px solid rgba(66, 165, 245, 0.9); }
</style>
