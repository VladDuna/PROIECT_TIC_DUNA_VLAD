const { Router } = require("express");
const { body, param, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");

const router = Router();
const mealPlansCol = firestore.collection("mealPlans");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function planToResponse(doc) {
  return { id: doc.id, ...doc.data() };
}

const planValidators = [
  body("name").isString().trim().isLength({ min: 2 }).withMessage("Numele planului este obligatoriu."),
  body("description").isString().trim().isLength({ min: 10 }).withMessage("Descrierea planului este obligatorie."),
  body("goal").isString().trim().notEmpty().withMessage("Obiectivul planului este obligatoriu."),
  body("estimatedCalories").isNumeric().withMessage("Caloriile estimate trebuie să fie numerice."),
  body("mealsPerDay").isNumeric().withMessage("Numărul de mese/zi trebuie să fie numeric."),
  body("estimatedPricePerDay").isNumeric().withMessage("Prețul estimativ/zi trebuie să fie numeric."),
  body("priceOptions").optional().isArray().withMessage("Opțiunile de preț trebuie să fie listă."),
  body("examples").optional().isArray(),
  body("benefits").optional().isArray(),
  body("tags").optional().isArray(),
  body("recommendedMealIds").optional().isArray(),
  body("imageUrl").optional().isString(),
  body("active").optional().isBoolean(),
  body("sortOrder").optional().isNumeric(),
];

const optionalPlanValidators = [
  body("name").optional().isString().trim().isLength({ min: 2 }).withMessage("Numele planului este invalid."),
  body("description").optional().isString().trim().isLength({ min: 10 }).withMessage("Descrierea planului este invalidă."),
  body("goal").optional().isString().trim().notEmpty().withMessage("Obiectivul planului este invalid."),
  body("estimatedCalories").optional().isNumeric().withMessage("Caloriile estimate trebuie să fie numerice."),
  body("mealsPerDay").optional().isNumeric().withMessage("Numărul de mese/zi trebuie să fie numeric."),
  body("estimatedPricePerDay").optional().isNumeric().withMessage("Prețul estimativ/zi trebuie să fie numeric."),
  body("priceOptions").optional().isArray().withMessage("Opțiunile de preț trebuie să fie listă."),
  body("examples").optional().isArray(),
  body("benefits").optional().isArray(),
  body("tags").optional().isArray(),
  body("recommendedMealIds").optional().isArray(),
  body("imageUrl").optional().isString(),
  body("active").optional().isBoolean(),
  body("sortOrder").optional().isNumeric(),
];

// GET /api/meal-plans - planuri active pentru utilizatori
router.get("/", verifyFirebaseToken, async (req, res) => {
  const includeInactive = req.query.includeInactive === "true";
  const snap = await mealPlansCol.get();

  const data = snap.docs
    .map(planToResponse)
    .filter((plan) => includeInactive || plan.active !== false)
    .sort((a, b) => Number(a.sortOrder || 99) - Number(b.sortOrder || 99));

  return res.json(data);
});

// GET /api/meal-plans/:id
router.get(
  "/:id",
  verifyFirebaseToken,
  [param("id").isString().trim().notEmpty()],
  validate,
  async (req, res) => {
    const doc = await mealPlansCol.doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: "Planul nu există." });
    return res.json(planToResponse(doc));
  }
);

// POST /api/meal-plans - admin: creare plan
router.post(
  "/",
  verifyFirebaseToken,
  requireAdmin,
  planValidators,
  validate,
  async (req, res) => {
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    const payload = {
      ...req.body,
      active: req.body.active !== false,
      estimatedCalories: Number(req.body.estimatedCalories || 0),
      mealsPerDay: Number(req.body.mealsPerDay || 3),
      estimatedPricePerDay: Number(req.body.estimatedPricePerDay || 0),
      sortOrder: Number(req.body.sortOrder || 99),
      createdAt: now,
      updatedAt: now,
    };

    const ref = await mealPlansCol.add(payload);
    return res.status(201).json({ id: ref.id });
  }
);

// PUT /api/meal-plans/:id - admin: actualizare plan
router.put(
  "/:id",
  verifyFirebaseToken,
  requireAdmin,
  [param("id").isString().trim().notEmpty(), ...optionalPlanValidators],
  validate,
  async (req, res) => {
    const ref = mealPlansCol.doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: "Planul nu există." });

    const payload = {
      ...req.body,
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
    };

    if (payload.estimatedCalories !== undefined) payload.estimatedCalories = Number(payload.estimatedCalories || 0);
    if (payload.mealsPerDay !== undefined) payload.mealsPerDay = Number(payload.mealsPerDay || 3);
    if (payload.estimatedPricePerDay !== undefined) payload.estimatedPricePerDay = Number(payload.estimatedPricePerDay || 0);
    if (payload.sortOrder !== undefined) payload.sortOrder = Number(payload.sortOrder || 99);

    await ref.set(payload, { merge: true });
    const updated = await ref.get();
    return res.json(planToResponse(updated));
  }
);

// DELETE /api/meal-plans/:id - admin: dezactivare plan, nu ștergere fizică
router.delete(
  "/:id",
  verifyFirebaseToken,
  requireAdmin,
  [param("id").isString().trim().notEmpty()],
  validate,
  async (req, res) => {
    const ref = mealPlansCol.doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: "Planul nu există." });

    await ref.set(
      {
        active: false,
        updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return res.json({ ok: true });
  }
);

module.exports = router;
