const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");
const {
  computePricing,
  getBusinessSettings,
  validatePromoCodeForOrder,
  incrementPromoUsage,
} = require("../utils/pricing");

const router = Router();
const ordersCol = firestore.collection("orders");

const VALID_STATUSES = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"];
const VALID_PAYMENT_METHODS = ["cash", "card_on_delivery", "online_mock", "stripe_test"];
const VALID_PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"];
const VALID_PRIORITIES = ["LOW", "NORMAL", "HIGH"];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function normalizeOrderItem(item) {
  const type = item.type === "plan" ? "plan" : "meal";

  return {
    id: item.id || item.mealId || item.planId,
    type,
    mealId: type === "meal" ? item.mealId || item.id : null,
    planId: type === "plan" ? item.planId || item.id : null,
    durationDays: type === "plan" ? Math.max(1, Number(item.durationDays || 1)) : null,
    name: item.name || (type === "plan" ? "Plan alimentar" : "Masă fără nume"),
    price: Number(item.price ?? 0),
    quantity: Math.max(1, Number(item.quantity ?? 1)),
    calories: Number(item.calories ?? item.meta?.estimatedCalories ?? 0),
    protein: Number(item.protein ?? 0),
    carbs: Number(item.carbs ?? 0),
    fiber: Number(item.fiber ?? 0),
    imageUrl: item.imageUrl || "",
    meta: item.meta || {},
  };
}

function orderToResponse(doc) {
  return { id: doc.id, ...doc.data() };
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

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function matchesOrderSearch(order, query) {
  const q = normalizeText(query);
  if (!q) return true;

  const searchable = [
    order.id,
    order.customer?.name,
    order.customer?.email,
    order.customer?.phone,
    order.address?.city,
    order.address?.street,
    order.promoCode,
    ...(Array.isArray(order.items) ? order.items.map((item) => item.name) : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(q);
}

function matchesDateRange(order, from, to) {
  if (!from && !to) return true;
  const deliveryDate = String(order.deliveryDate || "");
  if (!deliveryDate) return false;
  if (from && deliveryDate < from) return false;
  if (to && deliveryDate > to) return false;
  return true;
}

function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
}

function isNotPastDate(value) {
  if (!isValidDateString(value)) return false;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return value >= `${yyyy}-${mm}-${dd}`;
}

function hasValidPhoneLength(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 10;
}

const createOrderValidators = [
  body("items").isArray({ min: 1 }).withMessage("Comanda trebuie să conțină cel puțin un produs."),
  body("total").isNumeric().withMessage("Totalul comenzii este invalid."),
  body("deliveryDate")
    .custom(isNotPastDate)
    .withMessage("Data livrării este obligatorie și nu poate fi în trecut."),
  body("paymentMethod")
    .isIn(VALID_PAYMENT_METHODS)
    .withMessage("Metoda de plată este invalidă."),
  body("promoCode")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .trim()
    .isLength({ max: 40 })
    .withMessage("Codul promoțional este prea lung."),
  body("customer").isObject().withMessage("Datele clientului sunt obligatorii."),
  body("customer.name")
    .isString()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Numele clientului este obligatoriu."),
  body("customer.phone")
    .custom(hasValidPhoneLength)
    .withMessage("Telefonul trebuie să conțină cel puțin 10 cifre."),
  body("customer.email")
    .isEmail()
    .withMessage("Emailul clientului este invalid."),
  body("address").isObject().withMessage("Adresa de livrare este obligatorie."),
  body("address.city")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Orașul sau sectorul este obligatoriu."),
  body("address.street")
    .isString()
    .trim()
    .isLength({ min: 3 })
    .withMessage("Adresa de livrare este obligatorie."),
];

// POST /api/orders - creează o comandă pentru userul autentificat
router.post(
  "/",
  verifyFirebaseToken,
  createOrderValidators,
  validate,
  async (req, res) => {
    try {
      const uid = req.user.uid;
      const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

      const items = req.body.items.map(normalizeOrderItem);
      const settings = await getBusinessSettings(firestore);
      const promo = await validatePromoCodeForOrder(firestore, req.body.promoCode, items, settings);
      const pricing = computePricing(items, settings, promo);

      const payload = {
        userId: uid,
        customer: {
          name: req.body.customer.name.trim(),
          phone: req.body.customer.phone.trim(),
          email: req.body.customer.email.trim() || req.user.email || "",
        },
        address: {
          city: req.body.address.city.trim(),
          street: req.body.address.street.trim(),
          details: req.body.address.details || "",
        },
        items,
        subtotal: pricing.subtotal,
        minimumOrder: pricing.minimumOrder,
        smallOrderFee: pricing.smallOrderFee,
        serviceFee: pricing.serviceFee,
        packagingFee: pricing.packagingFee,
        weatherFee: pricing.weatherFee,
        deliveryFee: pricing.deliveryFee,
        deliveryFeeLabel: pricing.deliveryFeeLabel,
        promoCode: pricing.promoCode || "",
        promoType: pricing.promoType || "",
        promoDescription: pricing.promoDescription || "",
        promoDiscount: pricing.promoDiscount || 0,
        pricing,
        total: pricing.total,
        clientReportedTotal: Number(req.body.total || 0),
        clientReportedPricing: req.body.pricing || null,
        status: "PENDING",
        paymentStatus: req.body.paymentMethod === "online_mock" ? "PAID" : req.body.paymentMethod === "stripe_test" ? "PENDING" : "UNPAID",
        paymentProvider: req.body.paymentMethod === "stripe_test" ? "stripe" : "manual",
        priority: "NORMAL",
        deliveryWindow: req.body.deliveryWindow || "",
        adminNote: "",
        deliveryDate: req.body.deliveryDate,
        paymentMethod: req.body.paymentMethod,
        notes: req.body.notes || "",
        createdAt: now,
        updatedAt: now,
      };

      const ref = await ordersCol.add(payload);

      if (pricing.promoCode) {
        await incrementPromoUsage(firestore, pricing.promoCode);
      }

      return res.status(201).json({ id: ref.id, status: payload.status });
    } catch (error) {
      return res.status(error.statusCode || 500).json({ error: error.message || "Nu s-a putut crea comanda." });
    }
  }
);

// GET /api/orders/my - util pentru profil / verificare rapidă
router.get("/my", verifyFirebaseToken, async (req, res) => {
  const snap = await ordersCol
    .where("userId", "==", req.user.uid)
    .limit(20)
    .get();

  const data = snap.docs
    .map(orderToResponse)
    .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));

  return res.json(data);
});

// GET /api/orders/my/:id - detalii comandă pentru utilizatorul autentificat
router.get("/my/:id", verifyFirebaseToken, async (req, res) => {
  const snap = await ordersCol.doc(req.params.id).get();

  if (!snap.exists) return res.status(404).json({ error: "Comanda nu există." });

  const order = orderToResponse(snap);
  if (order.userId !== req.user.uid) {
    return res.status(404).json({ error: "Comanda nu există pentru acest utilizator." });
  }

  return res.json(order);
});

// GET /api/orders/admin/all - admin: listă comenzi pentru panoul de administrare
router.get("/admin/all", verifyFirebaseToken, requireAdmin, async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit || 200), 1), 300);
  const snap = await ordersCol.orderBy("createdAt", "desc").limit(limit).get();

  let data = snap.docs.map(orderToResponse);

  if (req.query.status && req.query.status !== "ALL") {
    data = data.filter((order) => (order.status || "PENDING") === req.query.status);
  }

  if (req.query.paymentStatus && req.query.paymentStatus !== "ALL") {
    data = data.filter((order) => (order.paymentStatus || "UNPAID") === req.query.paymentStatus);
  }

  data = data.filter((order) => matchesDateRange(order, req.query.from, req.query.to));
  data = data.filter((order) => matchesOrderSearch(order, req.query.q));

  data.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));

  return res.json(data);
});

// PATCH /api/orders/admin/:id/status - admin: actualizare status comandă
router.patch(
  "/admin/:id/status",
  verifyFirebaseToken,
  requireAdmin,
  [body("status").isIn(VALID_STATUSES).withMessage("Status comandă invalid.")],
  validate,
  async (req, res) => {
    const ref = ordersCol.doc(req.params.id);
    const snap = await ref.get();

    if (!snap.exists) return res.status(404).json({ error: "Comanda nu există." });

    await ref.set(
      {
        status: req.body.status,
        updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    const updated = await ref.get();
    return res.json(orderToResponse(updated));
  }
);

// PATCH /api/orders/admin/:id - admin: actualizare câmpuri operaționale comandă
router.patch(
  "/admin/:id",
  verifyFirebaseToken,
  requireAdmin,
  [
    body("status").optional().isIn(VALID_STATUSES).withMessage("Status comandă invalid."),
    body("paymentStatus").optional().isIn(VALID_PAYMENT_STATUSES).withMessage("Status plată invalid."),
    body("priority").optional().isIn(VALID_PRIORITIES).withMessage("Prioritate invalidă."),
    body("deliveryWindow").optional().isString().trim().isLength({ max: 80 }).withMessage("Intervalul de livrare este prea lung."),
    body("adminNote").optional().isString().trim().isLength({ max: 1000 }).withMessage("Nota admin este prea lungă."),
  ],
  validate,
  async (req, res) => {
    const ref = ordersCol.doc(req.params.id);
    const snap = await ref.get();

    if (!snap.exists) return res.status(404).json({ error: "Comanda nu există." });

    const allowedFields = ["status", "paymentStatus", "priority", "deliveryWindow", "adminNote"];
    const updatePayload = {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updatePayload[field] = typeof req.body[field] === "string" ? req.body[field].trim() : req.body[field];
      }
    });

    if (Object.keys(updatePayload).length === 0) {
      return res.status(400).json({ error: "Nu ai trimis niciun câmp de actualizat." });
    }

    updatePayload.updatedAt = firebaseAdmin.firestore.FieldValue.serverTimestamp();

    await ref.set(updatePayload, { merge: true });

    const updated = await ref.get();
    return res.json(orderToResponse(updated));
  }
);

module.exports = router;
