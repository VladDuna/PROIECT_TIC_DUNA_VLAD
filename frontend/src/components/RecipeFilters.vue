<template>
  <v-card
    rounded="xl"
    elevation="8"
    class="filters-card"
    :class="layout === 'vertical' ? 'filters-card--vertical' : 'filters-card--horizontal'"
  >
    <div class="filters-header">
      <div class="filters-icon">
        <v-icon icon="mdi-tune-variant" size="21" />
      </div>
      <div>
        <div class="filters-heading">Filtre</div>
        <div class="filters-helper">
          Alege doar criteriile importante. Restul poate rămâne pe „Toate”.
        </div>
      </div>
    </div>

    <div class="filters-layout">
      <v-text-field
        :model-value="queryValue"
        label="Caută masă"
        placeholder="Ex: pui, somon, vegetarian"
        variant="outlined"
        density="comfortable"
        hide-details
        clearable
        prepend-inner-icon="mdi-magnify"
        class="filter-item friendly-input"
        @update:model-value="setQuery"
      />

      <v-select
        v-if="mode === 'catalog'"
        :model-value="mealTypeValue"
        :items="mealTypeItems"
        :menu-props="filterMenuProps"
        item-title="title"
        item-value="value"
        label="Categorie"
        variant="outlined"
        density="comfortable"
        hide-details
        class="filter-item friendly-input"
        @update:model-value="setMealType"
      />

      <v-select
        :model-value="preferenceValue"
        :items="preferenceItems"
        :menu-props="filterMenuProps"
        item-title="title"
        item-value="value"
        label="Preferință"
        variant="outlined"
        density="comfortable"
        hide-details
        class="filter-item friendly-input"
        @update:model-value="setPreference"
      />

      <div v-if="mode === 'catalog'" class="range-wrap friendly-range">
        <div class="range-label-row">
          <span>Calorii</span>
          <strong>{{ calRangeValue[0] }}–{{ calRangeValue[1] }} kcal</strong>
        </div>
        <v-range-slider
          :model-value="calRangeValue"
          :min="0"
          :max="2000"
          :step="50"
          color="primary"
          track-color="grey-darken-1"
          thumb-label
          hide-details
          @update:model-value="setCalRange"
        />
      </div>

      <div v-else class="range-wrap friendly-range">
        <div class="range-label-row">
          <span>Calorii maxime</span>
          <strong>{{ maxCaloriesValue }} kcal</strong>
        </div>
        <v-slider
          :model-value="maxCaloriesValue"
          :min="0"
          :max="2000"
          :step="50"
          color="primary"
          track-color="grey-darken-1"
          thumb-label
          hide-details
          @update:model-value="setMaxCalories"
        />
      </div>

      <div class="range-wrap price-wrap friendly-range">
        <div class="range-label-row">
          <span>Preț maxim</span>
          <strong>{{ maxPriceValue }} lei</strong>
        </div>
        <v-slider
          :model-value="maxPriceValue"
          :min="20"
          :max="200"
          :step="5"
          color="primary"
          track-color="grey-darken-1"
          thumb-label
          hide-details
          @update:model-value="setMaxPrice"
        />
      </div>

      <v-select
        v-if="mode === 'catalog'"
        :model-value="sortByValue"
        :items="sortItems"
        :menu-props="filterMenuProps"
        item-title="title"
        item-value="value"
        label="Sortare"
        variant="outlined"
        density="comfortable"
        hide-details
        class="filter-item friendly-input"
        @update:model-value="setSortBy"
      />
    </div>
  </v-card>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  mode: { type: String, default: "catalog" },
  modelValue: { type: Object, default: () => ({}) },
  layout: { type: String, default: "horizontal" },
});

const emit = defineEmits(["update:modelValue"]);

const filterMenuProps = {
  maxHeight: 320,
  location: "bottom",
  offset: 8,
  zIndex: 5000,
  contentClass: "calendiet-filter-menu",
};

const mealTypeItems = [
  { title: "Toate categoriile", value: "__all__" },
  { title: "Mic dejun", value: "breakfast" },
  { title: "Prânz", value: "lunch" },
  { title: "Cină", value: "dinner" },
  { title: "Gustare", value: "snack" },
];

const preferenceItems = [
  { title: "Toate preferințele", value: "__all__" },
  { title: "High protein", value: "high_protein" },
  { title: "Weight loss", value: "weight_loss" },
  { title: "Vegetarian", value: "vegetarian" },
  { title: "Low carb", value: "low_carb" },
];

const sortItems = [
  { title: "Recomandate", value: "recommended" },
  { title: "Cele mai populare", value: "popular" },
  { title: "Preț crescător", value: "price_asc" },
  { title: "Preț descrescător", value: "price_desc" },
  { title: "Mai puține calorii", value: "cal_asc" },
  { title: "Mai multe proteine", value: "protein_desc" },
];

const queryValue = computed(() => props.modelValue?.query ?? "");
const mealTypeValue = computed(() => props.modelValue?.mealType ?? "__all__");
const preferenceValue = computed(() => props.modelValue?.preference ?? "__all__");
const sortByValue = computed(() => props.modelValue?.sortBy ?? "recommended");
const calRangeValue = computed(() => {
  const value = props.modelValue?.calRange;
  return Array.isArray(value) && value.length === 2 ? value : [0, 2000];
});
const maxCaloriesValue = computed(() => Number(props.modelValue?.maxCalories ?? 2000));
const maxPriceValue = computed(() => Number(props.modelValue?.maxPrice ?? 200));

function updateFilter(patch) {
  emit("update:modelValue", {
    ...(props.modelValue || {}),
    ...patch,
  });
}

function setQuery(value) {
  updateFilter({ query: value || "" });
}

function setMealType(value) {
  updateFilter({ mealType: value && value !== "__all__" ? value : null });
}

function setPreference(value) {
  updateFilter({ preference: value || "__all__" });
}

function setSortBy(value) {
  updateFilter({ sortBy: value || "recommended" });
}

function setCalRange(value) {
  const range = Array.isArray(value) && value.length === 2 ? value.map(Number) : [0, 2000];
  updateFilter({ calRange: range });
}

function setMaxCalories(value) {
  updateFilter({ maxCalories: Number(value || 2000) });
}

function setMaxPrice(value) {
  updateFilter({ maxPrice: Number(value || 200) });
}
</script>

<style scoped>
.filters-card {
  padding: 18px !important;
  background: linear-gradient(180deg, rgba(255,255,255,.055), rgba(255,255,255,.032)) !important;
  border: 1px solid rgba(255,255,255,.09);
  overflow: visible !important;
}
.filters-header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid rgba(255,255,255,.08);
}
.filters-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), .13);
}
.filters-heading {
  font-weight: 950;
  font-size: 1.15rem;
  line-height: 1.15;
}
.filters-helper {
  margin-top: 4px;
  max-width: 520px;
  color: rgba(255,255,255,.64);
  font-size: .92rem;
  line-height: 1.35;
}
.filters-layout {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
}
.filters-card--vertical .filters-layout {
  display: grid;
  gap: 15px;
}
.filter-item {
  min-width: 230px;
  flex: 1 1 230px;
}
.filters-card--vertical .filter-item {
  min-width: 0;
  width: 100%;
}
.range-wrap {
  min-width: 300px;
  flex: 1 1 340px;
  padding: 12px 14px 6px;
  border-radius: 16px;
  background: rgba(255,255,255,.035);
  border: 1px solid rgba(255,255,255,.07);
}
.filters-card--vertical .range-wrap {
  min-width: 0;
  width: 100%;
}
.price-wrap { max-width: 370px; }
.filters-card--vertical .price-wrap { max-width: none; }
.range-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: rgba(255,255,255,.68);
  font-size: .92rem;
}
.range-label-row strong {
  color: rgba(255,255,255,.92);
  font-size: .95rem;
}
:deep(.friendly-input),
:deep(.friendly-input *),
:deep(.v-slider),
:deep(.v-slider *) {
  pointer-events: auto !important;
}
:deep(.friendly-input .v-field) {
  min-height: 50px;
  border-radius: 14px;
  cursor: pointer;
}
:deep(.friendly-input .v-label) {
  font-size: .98rem;
}
@media (max-width: 720px) {
  .filters-card { padding: 15px !important; }
  .filters-header { align-items: center; }
  .filter-item, .range-wrap { min-width: 0; width: 100%; flex-basis: 100%; }
}
</style>
