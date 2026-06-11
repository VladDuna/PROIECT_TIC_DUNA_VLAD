import { defineStore } from "pinia";
import { getBusinessSettings } from "../services/platformSettings.service";
import { validatePromoCode } from "../services/promoCodes.service";

const STORAGE_KEY = "calendiet.cart.v1";
const PROMO_STORAGE_KEY = "calendiet.cart.promo.v1";

export const DEFAULT_FEE_CONFIG = Object.freeze({
  minimumOrder: 70,
  freeDeliveryThreshold: 180,
  reducedDeliveryThreshold: 130,
  standardDeliveryThreshold: 70,
  lowOrderDeliveryFee: 11.99,
  standardDeliveryFee: 7.99,
  reducedDeliveryFee: 4.99,
  serviceFeePercent: 0.045,
  minimumServiceFee: 2.49,
  maximumServiceFee: 7.99,
  packagingFeePerItem: 1.49,
  maximumPackagingFee: 5.99,
  weatherFeeEnabled: false,
  weatherFee: 0,
  weatherFeeMessage: "Taxă condiții speciale activată temporar.",
});

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function normalizePrice(value) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue >= 0 ? numberValue : 0;
}

function normalizeQuantity(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return 1;
  return Math.max(1, Math.floor(numberValue));
}

function normalizeDurationDays(value) {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return 1;
  return Math.max(1, Math.floor(numberValue));
}

function normalizeFeeSettings(settings = {}) {
  return {
    ...DEFAULT_FEE_CONFIG,
    ...(settings || {}),
    minimumOrder: normalizePrice(settings.minimumOrder ?? DEFAULT_FEE_CONFIG.minimumOrder),
    freeDeliveryThreshold: normalizePrice(settings.freeDeliveryThreshold ?? DEFAULT_FEE_CONFIG.freeDeliveryThreshold),
    reducedDeliveryThreshold: normalizePrice(settings.reducedDeliveryThreshold ?? DEFAULT_FEE_CONFIG.reducedDeliveryThreshold),
    standardDeliveryThreshold: normalizePrice(settings.standardDeliveryThreshold ?? DEFAULT_FEE_CONFIG.standardDeliveryThreshold),
    lowOrderDeliveryFee: normalizePrice(settings.lowOrderDeliveryFee ?? DEFAULT_FEE_CONFIG.lowOrderDeliveryFee),
    standardDeliveryFee: normalizePrice(settings.standardDeliveryFee ?? DEFAULT_FEE_CONFIG.standardDeliveryFee),
    reducedDeliveryFee: normalizePrice(settings.reducedDeliveryFee ?? DEFAULT_FEE_CONFIG.reducedDeliveryFee),
    serviceFeePercent: Math.max(0, Number(settings.serviceFeePercent ?? DEFAULT_FEE_CONFIG.serviceFeePercent)),
    minimumServiceFee: normalizePrice(settings.minimumServiceFee ?? DEFAULT_FEE_CONFIG.minimumServiceFee),
    maximumServiceFee: normalizePrice(settings.maximumServiceFee ?? DEFAULT_FEE_CONFIG.maximumServiceFee),
    packagingFeePerItem: normalizePrice(settings.packagingFeePerItem ?? DEFAULT_FEE_CONFIG.packagingFeePerItem),
    maximumPackagingFee: normalizePrice(settings.maximumPackagingFee ?? DEFAULT_FEE_CONFIG.maximumPackagingFee),
    weatherFeeEnabled: Boolean(settings.weatherFeeEnabled),
    weatherFee: normalizePrice(settings.weatherFee ?? DEFAULT_FEE_CONFIG.weatherFee),
    weatherFeeMessage: String(settings.weatherFeeMessage || DEFAULT_FEE_CONFIG.weatherFeeMessage),
  };
}

function getPlanPrice(plan, durationDays = 1) {
  const days = normalizeDurationDays(durationDays);
  const match = Array.isArray(plan.priceOptions)
    ? plan.priceOptions.find((option) => Number(option.days) === days)
    : null;

  if (match) return normalizePrice(match.price);
  return normalizePrice(plan.estimatedPricePerDay ?? plan.price ?? 0) * days;
}

function toMealCartItem(meal, quantity = 1) {
  return {
    id: meal.id,
    type: "meal",
    mealId: meal.id,
    name: meal.name || "Masă fără nume",
    imageUrl: meal.imageUrl || "",
    mealTypes: Array.isArray(meal.mealTypes) ? meal.mealTypes : [],
    calories: Number(meal.calories ?? 0),
    protein: Number(meal.protein ?? 0),
    carbs: Number(meal.carbs ?? 0),
    fiber: Number(meal.fiber ?? 0),
    price: normalizePrice(meal.price ?? meal.priceRon ?? meal.priceLei ?? 0),
    quantity: normalizeQuantity(quantity),
  };
}

function toPlanCartItem(plan, durationDays = 1, quantity = 1, options = {}) {
  const days = normalizeDurationDays(durationDays);
  return {
    id: `plan:${plan.id}:${days}`,
    type: "plan",
    planId: plan.id,
    durationDays: days,
    name: `${plan.name || "Plan alimentar"} (${days} ${days === 1 ? "zi" : "zile"})`,
    baseName: plan.name || "Plan alimentar",
    imageUrl: plan.imageUrl || "",
    mealTypes: [],
    calories: Number(plan.estimatedCalories ?? 0),
    protein: 0,
    carbs: 0,
    fiber: 0,
    price: getPlanPrice(plan, days),
    quantity: normalizeQuantity(quantity),
    meta: {
      ...(options.meta && typeof options.meta === "object" ? options.meta : {}),
      goal: plan.goal || "",
      mealsPerDay: Number(plan.mealsPerDay || 0),
      estimatedCalories: Number(plan.estimatedCalories || 0),
      deliveryStartDate: options.deliveryStartDate || "",
      deliveryWindow: options.deliveryWindow || "",
      previewMeals: Array.isArray(options.previewMeals) ? options.previewMeals : [],
    },
  };
}

function toCustomPlanCartItem(customPlan, quantity = 1) {
  const selectedMeals = Array.isArray(customPlan.selectedMeals) ? customPlan.selectedMeals : [];
  const selectedMealIds = selectedMeals.map((meal) => meal?.id).filter(Boolean).join("-") || "empty";
  const plannedDate = customPlan.plannedDate || "no-date";
  const price = selectedMeals.reduce((sum, meal) => sum + normalizePrice(meal?.price ?? meal?.priceRon ?? meal?.priceLei ?? 0), 0);
  const sum = (key) => selectedMeals.reduce((total, meal) => total + Number(meal?.[key] ?? 0), 0);

  return {
    id: `custom-plan:${plannedDate}:${selectedMealIds}`,
    type: "plan",
    planId: "custom-plan",
    durationDays: 1,
    name: `Plan personalizat (${plannedDate})`,
    baseName: "Plan personalizat",
    imageUrl: customPlan.imageUrl || selectedMeals.find((meal) => meal?.imageUrl)?.imageUrl || "",
    mealTypes: [],
    calories: sum("calories"),
    protein: sum("protein"),
    carbs: sum("carbs"),
    fiber: sum("fiber"),
    price,
    quantity: normalizeQuantity(quantity),
    meta: {
      isCustomPlan: true,
      plannedDate,
      deliveryStartDate: plannedDate,
      deliveryWindow: customPlan.deliveryWindow || "",
      mealsPerDay: selectedMeals.length,
      estimatedCalories: sum("calories"),
      selectedMealIds: selectedMeals.map((meal) => meal.id).filter(Boolean),
      previewMeals: selectedMeals.map((meal) => ({
        id: meal.id,
        name: meal.name || "Masă",
        price: normalizePrice(meal.price ?? meal.priceRon ?? meal.priceLei ?? 0),
        calories: Number(meal.calories ?? 0),
        protein: Number(meal.protein ?? 0),
      })),
      source: "custom_plan_builder",
    },
  };
}

function toReorderCartItem(orderItem, index = 0, orderId = "") {
  if (!orderItem) return null;

  const type = orderItem.type === "plan" || orderItem.planId ? "plan" : "meal";
  const quantity = normalizeQuantity(orderItem.quantity || 1);
  const price = normalizePrice(orderItem.price ?? orderItem.priceRon ?? orderItem.priceLei ?? 0);
  const baseId = orderItem.mealId || orderItem.planId || orderItem.id || `${type}-${index}`;
  const safeOrderId = orderId || "order";
  const baseMeta = orderItem.meta && typeof orderItem.meta === "object" ? orderItem.meta : {};

  return {
    ...orderItem,
    id: `reorder:${safeOrderId}:${type}:${baseId}:${index}`,
    type,
    mealId: type === "meal" ? (orderItem.mealId || orderItem.id || baseId) : undefined,
    planId: type === "plan" ? (orderItem.planId || orderItem.id || baseId) : undefined,
    durationDays: type === "plan" ? normalizeDurationDays(orderItem.durationDays || baseMeta.durationDays || 1) : undefined,
    name: orderItem.name || (type === "plan" ? "Plan alimentar" : "Masă"),
    baseName: orderItem.baseName || orderItem.name || "",
    imageUrl: orderItem.imageUrl || "",
    mealTypes: Array.isArray(orderItem.mealTypes) ? orderItem.mealTypes : [],
    calories: Number(orderItem.calories ?? baseMeta.estimatedCalories ?? 0),
    protein: Number(orderItem.protein ?? 0),
    carbs: Number(orderItem.carbs ?? 0),
    fiber: Number(orderItem.fiber ?? 0),
    price,
    quantity,
    meta: {
      ...baseMeta,
      reorderedFromOrderId: orderId || "",
      reorderedFromOrderItemIndex: index,
    },
  };
}

function normalizeStoredItem(item) {
  const type = item.type === "plan" ? "plan" : "meal";
  return {
    ...item,
    type,
    id: item.id,
    price: normalizePrice(item.price),
    quantity: normalizeQuantity(item.quantity),
    durationDays: type === "plan" ? normalizeDurationDays(item.durationDays) : undefined,
    calories: Number(item.calories ?? 0),
    protein: Number(item.protein ?? 0),
    carbs: Number(item.carbs ?? 0),
    fiber: Number(item.fiber ?? 0),
  };
}

function computePromoDiscountFromPromo(promo, subtotal, deliveryFee, totalBeforeDiscount) {
  if (!promo?.code) return 0;
  if (Number(promo.minSubtotal || 0) > 0 && subtotal < Number(promo.minSubtotal || 0)) return 0;
  const type = String(promo.type || "PERCENT").toUpperCase();
  const value = Number(promo.value || 0);

  if (type === "FREE_DELIVERY") return roundMoney(deliveryFee);
  if (type === "FIXED") return roundMoney(Math.min(Math.max(0, value), totalBeforeDiscount));

  const percent = Math.min(Math.max(0, value), 100);
  return roundMoney(Math.min(subtotal * (percent / 100), totalBeforeDiscount));
}

export const useCartStore = defineStore("cart", {
  state: () => ({
    items: [],
    loaded: false,
    feeSettings: normalizeFeeSettings(DEFAULT_FEE_CONFIG),
    settingsLoaded: false,
    appliedPromo: null,
  }),

  getters: {
    settings: (state) => normalizeFeeSettings(state.feeSettings),
    minimumOrder() { return this.settings.minimumOrder; },
    freeDeliveryThreshold() { return this.settings.freeDeliveryThreshold; },
    reducedDeliveryThreshold() { return this.settings.reducedDeliveryThreshold; },
    standardDeliveryThreshold() { return this.settings.standardDeliveryThreshold; },
    totalItems: (state) => state.items.reduce((sum, item) => sum + normalizeQuantity(item.quantity), 0),

    subtotal: (state) =>
      roundMoney(
        state.items.reduce((sum, item) => {
          return sum + normalizePrice(item.price) * normalizeQuantity(item.quantity);
        }, 0)
      ),

    smallOrderFee() {
      if (this.isEmpty || this.subtotal >= this.settings.minimumOrder) return 0;
      return roundMoney(this.settings.minimumOrder - this.subtotal);
    },

    serviceFee() {
      if (this.isEmpty) return 0;
      const percentFee = this.subtotal * this.settings.serviceFeePercent;
      return roundMoney(
        Math.min(
          this.settings.maximumServiceFee,
          Math.max(this.settings.minimumServiceFee, percentFee)
        )
      );
    },

    packagingFee() {
      if (this.isEmpty) return 0;
      return roundMoney(
        Math.min(this.settings.maximumPackagingFee, this.totalItems * this.settings.packagingFeePerItem)
      );
    },

    weatherFee() {
      return this.isEmpty || !this.settings.weatherFeeEnabled ? 0 : roundMoney(this.settings.weatherFee);
    },

    deliveryFee() {
      if (this.isEmpty) return 0;
      if (this.subtotal >= this.settings.freeDeliveryThreshold) return 0;
      if (this.subtotal >= this.settings.reducedDeliveryThreshold) return this.settings.reducedDeliveryFee;
      if (this.subtotal >= this.settings.standardDeliveryThreshold) return this.settings.standardDeliveryFee;
      return this.settings.lowOrderDeliveryFee;
    },

    totalBeforeDiscount() {
      return roundMoney(
        this.subtotal +
          this.smallOrderFee +
          this.serviceFee +
          this.packagingFee +
          this.weatherFee +
          this.deliveryFee
      );
    },

    promoDiscount() {
      return computePromoDiscountFromPromo(this.appliedPromo, this.subtotal, this.deliveryFee, this.totalBeforeDiscount);
    },

    total() {
      return roundMoney(Math.max(0, this.totalBeforeDiscount - this.promoDiscount));
    },

    isEmpty: (state) => state.items.length === 0,

    isMinimumReached() {
      return this.subtotal >= this.settings.minimumOrder;
    },

    missingForMinimum() {
      return roundMoney(Math.max(0, this.settings.minimumOrder - this.subtotal));
    },

    freeDeliveryRemaining() {
      return roundMoney(Math.max(0, this.settings.freeDeliveryThreshold - this.subtotal));
    },

    deliveryFeeLabel() {
      if (this.isEmpty) return "—";
      if (this.deliveryFee === 0) return "Livrare gratuită";
      if (this.subtotal < this.settings.minimumOrder) return "Livrare standard pentru comandă mică";
      if (this.subtotal >= this.settings.reducedDeliveryThreshold) return "Livrare redusă";
      return "Livrare standard";
    },

    priceBreakdown() {
      return {
        subtotal: this.subtotal,
        minimumOrder: this.settings.minimumOrder,
        smallOrderFee: this.smallOrderFee,
        serviceFee: this.serviceFee,
        packagingFee: this.packagingFee,
        weatherFee: this.weatherFee,
        weatherFeeEnabled: this.settings.weatherFeeEnabled,
        weatherFeeMessage: this.settings.weatherFeeMessage,
        deliveryFee: this.deliveryFee,
        totalBeforeDiscount: this.totalBeforeDiscount,
        promoCode: this.appliedPromo?.code || "",
        promoType: this.appliedPromo?.type || "",
        promoDescription: this.appliedPromo?.description || "",
        promoDiscount: this.promoDiscount,
        total: this.total,
        deliveryFeeLabel: this.deliveryFeeLabel,
        freeDeliveryThreshold: this.settings.freeDeliveryThreshold,
        reducedDeliveryThreshold: this.settings.reducedDeliveryThreshold,
        standardDeliveryThreshold: this.settings.standardDeliveryThreshold,
        feeModelVersion: "calendiet_fee_v3_admin_settings_promos",
      };
    },
  },

  actions: {
    async loadPricingSettings() {
      try {
        const settings = await getBusinessSettings();
        this.feeSettings = normalizeFeeSettings(settings);
        this.settingsLoaded = true;
      } catch {
        this.feeSettings = normalizeFeeSettings(DEFAULT_FEE_CONFIG);
      }
    },

    loadFromStorage() {
      if (this.loaded) return;
      this.loaded = true;

      if (typeof localStorage === "undefined") return;

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        this.items = Array.isArray(parsed)
          ? parsed.filter((item) => item?.id).map(normalizeStoredItem)
          : [];
      } catch {
        this.items = [];
      }

      try {
        const rawPromo = localStorage.getItem(PROMO_STORAGE_KEY);
        const parsedPromo = rawPromo ? JSON.parse(rawPromo) : null;
        this.appliedPromo = parsedPromo?.code ? parsedPromo : null;
      } catch {
        this.appliedPromo = null;
      }
    },

    persist() {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
      if (this.appliedPromo?.code) {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(this.appliedPromo));
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    },

    addItem(meal, quantity = 1) {
      this.loadFromStorage();

      if (!meal?.id) return;

      const cartItem = toMealCartItem(meal, quantity);
      const existing = this.items.find((item) => item.id === cartItem.id);
      if (existing) {
        existing.quantity = normalizeQuantity(existing.quantity) + normalizeQuantity(quantity);
      } else {
        this.items.push(cartItem);
      }

      this.persist();
    },

    addPlan(plan, durationDays = 1, quantity = 1, options = {}) {
      this.loadFromStorage();

      if (!plan?.id) return;

      const cartItem = toPlanCartItem(plan, durationDays, quantity, options);
      const existing = this.items.find((item) => item.id === cartItem.id);
      if (existing) {
        existing.quantity = normalizeQuantity(existing.quantity) + normalizeQuantity(quantity);
        existing.meta = { ...(existing.meta || {}), ...(cartItem.meta || {}) };
      } else {
        this.items.push(cartItem);
      }

      this.persist();
    },

    addCustomPlan(customPlan, quantity = 1) {
      this.loadFromStorage();

      const selectedMeals = Array.isArray(customPlan?.selectedMeals) ? customPlan.selectedMeals : [];
      if (selectedMeals.length === 0) return;

      const cartItem = toCustomPlanCartItem(customPlan, quantity);
      const existing = this.items.find((item) => item.id === cartItem.id);
      if (existing) {
        existing.quantity = normalizeQuantity(existing.quantity) + normalizeQuantity(quantity);
        existing.meta = { ...(existing.meta || {}), ...(cartItem.meta || {}) };
      } else {
        this.items.push(cartItem);
      }

      this.persist();
    },

    async applyPromoCode(code) {
      this.loadFromStorage();
      const normalizedCode = String(code || "").trim().toUpperCase().replace(/\s+/g, "");
      if (!normalizedCode) throw new Error("Introdu un cod promoțional.");

      const response = await validatePromoCode({
        code: normalizedCode,
        items: this.items,
        subtotal: this.subtotal,
        deliveryFee: this.deliveryFee,
        totalBeforeDiscount: this.totalBeforeDiscount,
      });

      if (!response?.promo?.code) throw new Error("Codul promoțional nu a putut fi validat.");
      this.appliedPromo = response.promo;
      this.persist();
      return response;
    },

    removePromoCode() {
      this.appliedPromo = null;
      this.persist();
    },

    increase(id) {
      const item = this.items.find((entry) => entry.id === id);
      if (!item) return;
      item.quantity = normalizeQuantity(item.quantity) + 1;
      this.persist();
    },

    decrease(id) {
      const item = this.items.find((entry) => entry.id === id);
      if (!item) return;

      const nextQuantity = normalizeQuantity(item.quantity) - 1;
      if (nextQuantity <= 0) {
        this.removeItem(id);
        return;
      }

      item.quantity = nextQuantity;
      this.persist();
    },

    updateQuantity(id, quantity) {
      const item = this.items.find((entry) => entry.id === id);
      if (!item) return;
      item.quantity = normalizeQuantity(quantity);
      this.persist();
    },

    removeItem(id) {
      this.items = this.items.filter((item) => item.id !== id);
      if (this.items.length === 0) this.appliedPromo = null;
      this.persist();
    },

    replaceWithOrder(order) {
      this.loadFromStorage();

      const orderItems = Array.isArray(order?.items) ? order.items : [];
      const nextItems = orderItems
        .map((item, index) => toReorderCartItem(item, index, order?.id || ""))
        .filter(Boolean)
        .map(normalizeStoredItem);

      this.items = nextItems;
      this.appliedPromo = null;
      this.persist();

      return this.items.length;
    },

    clear() {
      this.items = [];
      this.appliedPromo = null;
      this.persist();
    },
  },
});
