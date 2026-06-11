const { Router } = require("express");
const { body, param, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");
const {
  computeBasePricing,
  computePromoDiscount,
  getBusinessSettings,
  getPromoByCode,
  isPromoCurrentlyValid,
  normalizePromoCode,
  roundMoney,
} = require("../utils/pricing");

const router = Router();
const promoCodesCol = firestore.collection("promoCodes");
const VALID_PROMO_TYPES = ["PERCENT", "FIXED", "FREE_DELIVERY"];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function promoToResponse(doc) {
  return { id: doc.id, ...doc.data() };
}

function normalizePromoPayload(body = {}) {
  const code = normalizePromoCode(body.code);
  const type = String(body.type || "PERCENT").toUpperCase();

  return {
    code,
    type: VALID_PROMO_TYPES.includes(type) ? type : "PERCENT",
    value: Math.max(0, Number(body.value || 0)),
    description: String(body.description || "").trim(),
    active: body.active !== false,
    minSubtotal: Math.max(0, Number(body.minSubtotal || 0)),
    maxUses: Math.max(0, Number(body.maxUses || 0)),
    usedCount: Math.max(0, Number(body.usedCount || 0)),
    expiresAt: String(body.expiresAt || "").trim(),
  };
}

const promoValidators = [
  body("code").isString().trim().isLength({ min: 3, max: 32 }).withMessage("Codul trebuie să aibă între 3 și 32 caractere."),
  body("type").isIn(VALID_PROMO_TYPES).withMessage("Tip promo invalid."),
  body("value").isNumeric().withMessage("Valoarea reducerii trebuie să fie numerică."),
  body("description").optional().isString().trim().isLength({ max: 180 }).withMessage("Descrierea este prea lungă."),
  body("active").optional().isBoolean().withMessage("Statusul trebuie să fie boolean."),
  body("minSubtotal").optional().isNumeric().withMessage("Subtotalul minim trebuie să fie numeric."),
  body("maxUses").optional().isNumeric().withMessage("Limita de utilizări trebuie să fie numerică."),
  body("expiresAt").optional({ nullable: true, checkFalsy: true }).isString().trim().isLength({ max: 20 }),
];

router.get("/admin/all", verifyFirebaseToken, requireAdmin, async (req, res) => {
  const snap = await promoCodesCol.get();
  const data = snap.docs
    .map(promoToResponse)
    .sort((a, b) => String(a.code || a.id).localeCompare(String(b.code || b.id)));

  return res.json(data);
});

router.post("/admin", verifyFirebaseToken, requireAdmin, promoValidators, validate, async (req, res) => {
  const payload = normalizePromoPayload(req.body);
  if (!payload.code) return res.status(400).json({ error: "Codul promo este obligatoriu." });

  if (payload.type === "PERCENT" && payload.value > 100) {
    return res.status(400).json({ error: "Reducerea procentuală nu poate depăși 100%." });
  }

  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
  const ref = promoCodesCol.doc(payload.code);

  await ref.set(
    {
      ...payload,
      createdAt: now,
      updatedAt: now,
      updatedBy: req.user.uid,
    },
    { merge: true }
  );

  const updated = await ref.get();
  return res.status(201).json(promoToResponse(updated));
});

const optionalPromoValidators = [
  param("code").isString().trim().notEmpty(),
  body("type").optional().isIn(VALID_PROMO_TYPES).withMessage("Tip promo invalid."),
  body("value").optional().isNumeric().withMessage("Valoarea reducerii trebuie să fie numerică."),
  body("description").optional().isString().trim().isLength({ max: 180 }).withMessage("Descrierea este prea lungă."),
  body("active").optional().isBoolean().withMessage("Statusul trebuie să fie boolean."),
  body("minSubtotal").optional().isNumeric().withMessage("Subtotalul minim trebuie să fie numeric."),
  body("maxUses").optional().isNumeric().withMessage("Limita de utilizări trebuie să fie numerică."),
  body("expiresAt").optional({ nullable: true, checkFalsy: true }).isString().trim().isLength({ max: 20 }),
];

router.patch(
  "/admin/:code",
  verifyFirebaseToken,
  requireAdmin,
  optionalPromoValidators,
  validate,
  async (req, res) => {
    const code = normalizePromoCode(req.params.code);
    const ref = promoCodesCol.doc(code);
    const snap = await ref.get();

    if (!snap.exists) return res.status(404).json({ error: "Codul promo nu există." });

    const payload = normalizePromoPayload({ ...snap.data(), ...req.body, code });
    if (payload.type === "PERCENT" && payload.value > 100) {
      return res.status(400).json({ error: "Reducerea procentuală nu poate depăși 100%." });
    }

    await ref.set(
      {
        ...payload,
        updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
        updatedBy: req.user.uid,
      },
      { merge: true }
    );

    const updated = await ref.get();
    return res.json(promoToResponse(updated));
  }
);

router.post(
  "/validate",
  verifyFirebaseToken,
  [
    body("code").isString().trim().isLength({ min: 3, max: 32 }).withMessage("Codul promo este invalid."),
    body("items").optional().isArray(),
    body("subtotal").optional().isNumeric(),
    body("deliveryFee").optional().isNumeric(),
    body("totalBeforeDiscount").optional().isNumeric(),
  ],
  validate,
  async (req, res) => {
    const code = normalizePromoCode(req.body.code);
    const promo = await getPromoByCode(firestore, code);

    if (!promo) return res.status(404).json({ error: "Codul promoțional nu există." });

    let pricing;
    if (Array.isArray(req.body.items) && req.body.items.length > 0) {
      const settings = await getBusinessSettings(firestore);
      pricing = computeBasePricing(req.body.items, settings);
    } else {
      pricing = {
        subtotal: roundMoney(req.body.subtotal || 0),
        deliveryFee: roundMoney(req.body.deliveryFee || 0),
        totalBeforeDiscount: roundMoney(req.body.totalBeforeDiscount || req.body.subtotal || 0),
      };
    }

    const validity = isPromoCurrentlyValid(promo, pricing.subtotal);
    if (!validity.ok) return res.status(400).json({ error: validity.reason });

    const discount = computePromoDiscount(promo, pricing);
    return res.json({
      ok: true,
      promo: {
        code: promo.code || promo.id,
        type: promo.type || "PERCENT",
        value: Number(promo.value || 0),
        description: promo.description || "",
        minSubtotal: Number(promo.minSubtotal || 0),
      },
      discount,
      totalAfterDiscount: roundMoney(Math.max(0, pricing.totalBeforeDiscount - discount)),
    });
  }
);

module.exports = router;
