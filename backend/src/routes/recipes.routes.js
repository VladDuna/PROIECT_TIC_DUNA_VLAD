const { Router } = require("express");
const { body, param, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");

const router = Router();
const recipesCol = firestore.collection("recipes");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

// GET /api/recipes?sortField=createdAt&sortDir=desc
router.get("/", verifyFirebaseToken, async (req, res) => {
  const sortField = req.query.sortField || "createdAt";
  const sortDir = (req.query.sortDir || "desc").toLowerCase() === "asc" ? "asc" : "desc";

  const snap = await recipesCol.orderBy(sortField, sortDir).get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  res.json(data);
});

// GET /api/recipes/:id
router.get(
  "/:id",
  verifyFirebaseToken,
  [param("id").isString().notEmpty()],
  validate,
  async (req, res) => {
    const doc = await recipesCol.doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: "Not found" });
    res.json({ id: doc.id, ...doc.data() });
  }
);

// POST /api/recipes (admin)
router.post(
  "/",
  verifyFirebaseToken,
  requireAdmin,
  [
    body("name").isString().isLength({ min: 2 }),
    body("description").isString().isLength({ min: 1 }),
    body("mealTypes").isArray({ min: 1 }),
    body("ingredients").isArray({ min: 1 }),
    body("steps").isArray({ min: 1 }),
    body("calories").isNumeric(),
    body("protein").isNumeric(),
    body("carbs").isNumeric(),
    body("fiber").isNumeric(),
    body("price").optional().isNumeric(),
    body("imageUrl").optional().isString(),
     body("prepTime").optional().isNumeric(),

  ],
  validate,
  async (req, res) => {
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    const payload = { ...req.body, createdAt: now, updatedAt: now };

    const ref = await recipesCol.add(payload);
    res.status(201).json({ id: ref.id });
  }
);

// PUT /api/recipes/:id (admin)
router.put(
  "/:id",
  verifyFirebaseToken,
  requireAdmin,
  [
    param("id").isString().notEmpty(),
    body("name").optional().isString().isLength({ min: 2 }),
    body("description").optional().isString().isLength({ min: 1 }),
    body("mealTypes").optional().isArray({ min: 1 }),
    body("ingredients").optional().isArray({ min: 1 }),
    body("steps").optional().isArray({ min: 1 }),
    body("calories").optional().isNumeric(),
    body("protein").optional().isNumeric(),
    body("carbs").optional().isNumeric(),
    body("fiber").optional().isNumeric(),
    body("price").optional().isNumeric(),
    body("imageUrl").optional().isString(),
    body("prepTime").optional().isNumeric(),
  ],
  validate,
  async (req, res) => {
    const ref = recipesCol.doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ error: "Not found" });

    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    await ref.update({ ...req.body, updatedAt: now });

    res.json({ ok: true });
  }
);

// DELETE /api/recipes/:id (admin)
router.delete(
  "/:id",
  verifyFirebaseToken,
  requireAdmin,
  [param("id").isString().notEmpty()],
  validate,
  async (req, res) => {
    await recipesCol.doc(req.params.id).delete();
    res.json({ ok: true });
  }
);

module.exports = router;
