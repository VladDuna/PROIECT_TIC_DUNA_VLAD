const { firebaseAdmin } = require("../firebaseAdmin");

const DEFAULT_BUSINESS_SETTINGS = Object.freeze({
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
  currency: "RON",
});

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function normalizeNumber(value, fallback = 0) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function normalizeBusinessSettings(raw = {}) {
  const merged = { ...DEFAULT_BUSINESS_SETTINGS, ...(raw || {}) };

  return {
    minimumOrder: Math.max(0, normalizeNumber(merged.minimumOrder, DEFAULT_BUSINESS_SETTINGS.minimumOrder)),
    freeDeliveryThreshold: Math.max(0, normalizeNumber(merged.freeDeliveryThreshold, DEFAULT_BUSINESS_SETTINGS.freeDeliveryThreshold)),
    reducedDeliveryThreshold: Math.max(0, normalizeNumber(merged.reducedDeliveryThreshold, DEFAULT_BUSINESS_SETTINGS.reducedDeliveryThreshold)),
    standardDeliveryThreshold: Math.max(0, normalizeNumber(merged.standardDeliveryThreshold, DEFAULT_BUSINESS_SETTINGS.standardDeliveryThreshold)),
    lowOrderDeliveryFee: Math.max(0, normalizeNumber(merged.lowOrderDeliveryFee, DEFAULT_BUSINESS_SETTINGS.lowOrderDeliveryFee)),
    standardDeliveryFee: Math.max(0, normalizeNumber(merged.standardDeliveryFee, DEFAULT_BUSINESS_SETTINGS.standardDeliveryFee)),
    reducedDeliveryFee: Math.max(0, normalizeNumber(merged.reducedDeliveryFee, DEFAULT_BUSINESS_SETTINGS.reducedDeliveryFee)),
    serviceFeePercent: Math.max(0, normalizeNumber(merged.serviceFeePercent, DEFAULT_BUSINESS_SETTINGS.serviceFeePercent)),
    minimumServiceFee: Math.max(0, normalizeNumber(merged.minimumServiceFee, DEFAULT_BUSINESS_SETTINGS.minimumServiceFee)),
    maximumServiceFee: Math.max(0, normalizeNumber(merged.maximumServiceFee, DEFAULT_BUSINESS_SETTINGS.maximumServiceFee)),
    packagingFeePerItem: Math.max(0, normalizeNumber(merged.packagingFeePerItem, DEFAULT_BUSINESS_SETTINGS.packagingFeePerItem)),
    maximumPackagingFee: Math.max(0, normalizeNumber(merged.maximumPackagingFee, DEFAULT_BUSINESS_SETTINGS.maximumPackagingFee)),
    weatherFeeEnabled: Boolean(merged.weatherFeeEnabled),
    weatherFee: Math.max(0, normalizeNumber(merged.weatherFee, DEFAULT_BUSINESS_SETTINGS.weatherFee)),
    weatherFeeMessage: String(merged.weatherFeeMessage || DEFAULT_BUSINESS_SETTINGS.weatherFeeMessage).slice(0, 180),
    currency: String(merged.currency || "RON").toUpperCase(),
  };
}

async function getBusinessSettings(firestore) {
  const snap = await firestore.collection("platformSettings").doc("business").get();
  return normalizeBusinessSettings(snap.exists ? snap.data() : {});
}

function computeBasePricing(items, settings = DEFAULT_BUSINESS_SETTINGS) {
  const cfg = normalizeBusinessSettings(settings);
  const subtotal = roundMoney(
    (Array.isArray(items) ? items : []).reduce((sum, item) => {
      return sum + Number(item.price || 0) * Math.max(1, Number(item.quantity || 1));
    }, 0)
  );

  const totalItems = (Array.isArray(items) ? items : []).reduce((sum, item) => {
    return sum + Math.max(1, Number(item.quantity || 1));
  }, 0);

  const smallOrderFee = subtotal > 0 && subtotal < cfg.minimumOrder
    ? roundMoney(cfg.minimumOrder - subtotal)
    : 0;

  const serviceFee = subtotal > 0
    ? roundMoney(Math.min(cfg.maximumServiceFee, Math.max(cfg.minimumServiceFee, subtotal * cfg.serviceFeePercent)))
    : 0;

  const packagingFee = subtotal > 0
    ? roundMoney(Math.min(cfg.maximumPackagingFee, totalItems * cfg.packagingFeePerItem))
    : 0;

  const weatherFee = subtotal > 0 && cfg.weatherFeeEnabled ? roundMoney(cfg.weatherFee) : 0;

  let deliveryFee = 0;
  let deliveryFeeLabel = "Livrare gratuită";

  if (subtotal > 0 && subtotal < cfg.minimumOrder) {
    deliveryFee = cfg.lowOrderDeliveryFee;
    deliveryFeeLabel = "Livrare standard pentru comandă mică";
  } else if (subtotal >= cfg.minimumOrder && subtotal < cfg.reducedDeliveryThreshold) {
    deliveryFee = cfg.standardDeliveryFee;
    deliveryFeeLabel = "Livrare standard";
  } else if (subtotal >= cfg.reducedDeliveryThreshold && subtotal < cfg.freeDeliveryThreshold) {
    deliveryFee = cfg.reducedDeliveryFee;
    deliveryFeeLabel = "Livrare redusă";
  }

  const totalBeforeDiscount = roundMoney(subtotal + smallOrderFee + serviceFee + packagingFee + weatherFee + deliveryFee);

  return {
    subtotal,
    minimumOrder: cfg.minimumOrder,
    smallOrderFee: roundMoney(smallOrderFee),
    serviceFee: roundMoney(serviceFee),
    packagingFee: roundMoney(packagingFee),
    weatherFee: roundMoney(weatherFee),
    weatherFeeEnabled: cfg.weatherFeeEnabled,
    weatherFeeMessage: cfg.weatherFeeMessage,
    deliveryFee: roundMoney(deliveryFee),
    deliveryFeeLabel,
    freeDeliveryThreshold: cfg.freeDeliveryThreshold,
    reducedDeliveryThreshold: cfg.reducedDeliveryThreshold,
    standardDeliveryThreshold: cfg.standardDeliveryThreshold,
    totalBeforeDiscount,
  };
}

function normalizePromoCode(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

function timestampToMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.toDate === "function") return value.toDate().getTime();
  if (typeof value._seconds === "number") return value._seconds * 1000;
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function isPromoCurrentlyValid(promo, subtotal = 0) {
  if (!promo || promo.active === false) return { ok: false, reason: "Codul promoțional nu este activ." };

  const expiresAtMs = timestampToMillis(promo.expiresAt || promo.validUntil || "");
  if (expiresAtMs && expiresAtMs < Date.now()) {
    return { ok: false, reason: "Codul promoțional a expirat." };
  }

  const minSubtotal = Number(promo.minSubtotal || 0);
  if (subtotal < minSubtotal) {
    return { ok: false, reason: `Codul necesită un subtotal minim de ${minSubtotal.toFixed(2)} lei.` };
  }

  const maxUses = Number(promo.maxUses || 0);
  const usedCount = Number(promo.usedCount || 0);
  if (maxUses > 0 && usedCount >= maxUses) {
    return { ok: false, reason: "Codul promoțional a atins limita de utilizări." };
  }

  return { ok: true, reason: "" };
}

function computePromoDiscount(promo, pricing) {
  if (!promo) return 0;

  const type = String(promo.type || "PERCENT").toUpperCase();
  const value = Number(promo.value || 0);

  if (type === "FREE_DELIVERY") {
    return roundMoney(pricing.deliveryFee || 0);
  }

  if (type === "FIXED") {
    return roundMoney(Math.min(Math.max(0, value), pricing.totalBeforeDiscount || 0));
  }

  const percent = Math.min(Math.max(0, value), 100);
  return roundMoney(Math.min((pricing.subtotal || 0) * (percent / 100), pricing.totalBeforeDiscount || 0));
}

function computePricing(items, settings = DEFAULT_BUSINESS_SETTINGS, promo = null) {
  const base = computeBasePricing(items, settings);
  const promoDiscount = roundMoney(computePromoDiscount(promo, base));
  const total = roundMoney(Math.max(0, base.totalBeforeDiscount - promoDiscount));

  return {
    ...base,
    promoCode: promo?.code || "",
    promoType: promo?.type || "",
    promoDescription: promo?.description || "",
    promoDiscount,
    total,
    feeModelVersion: "calendiet_fee_v3_admin_settings_promos",
  };
}

async function getPromoByCode(firestore, code) {
  const normalized = normalizePromoCode(code);
  if (!normalized) return null;

  const doc = await firestore.collection("promoCodes").doc(normalized).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data(), code: doc.data().code || doc.id };
}

async function validatePromoCodeForOrder(firestore, code, items, settings) {
  const normalized = normalizePromoCode(code);
  if (!normalized) return null;

  const promo = await getPromoByCode(firestore, normalized);
  if (!promo) {
    const error = new Error("Codul promoțional nu există.");
    error.statusCode = 400;
    throw error;
  }

  const basePricing = computeBasePricing(items, settings);
  const validity = isPromoCurrentlyValid(promo, basePricing.subtotal);
  if (!validity.ok) {
    const error = new Error(validity.reason || "Codul promoțional nu este valid.");
    error.statusCode = 400;
    throw error;
  }

  return promo;
}

async function incrementPromoUsage(firestore, code) {
  const normalized = normalizePromoCode(code);
  if (!normalized) return;

  await firestore.collection("promoCodes").doc(normalized).set(
    {
      usedCount: firebaseAdmin.firestore.FieldValue.increment(1),
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

module.exports = {
  DEFAULT_BUSINESS_SETTINGS,
  normalizeBusinessSettings,
  getBusinessSettings,
  computeBasePricing,
  computePricing,
  normalizePromoCode,
  isPromoCurrentlyValid,
  computePromoDiscount,
  getPromoByCode,
  validatePromoCodeForOrder,
  incrementPromoUsage,
  roundMoney,
};
