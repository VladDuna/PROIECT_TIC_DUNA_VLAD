const { Router } = require("express");
const { param, body, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken } = require("../middlewares/auth");

const router = Router();
const plansCol = firestore.collection("dailyPlans");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function planId(uid, date) {
  return `${uid}_${date}`; // YYYY-MM-DD
}

function isValidDateString(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

// GET /api/plans/:date (owner)
router.get(
  "/:date",
  verifyFirebaseToken,
  [param("date").isString().custom(isValidDateString)],
  validate,
  async (req, res) => {
    const uid = req.user.uid;
    const date = req.params.date;

    const id = planId(uid, date);
    const doc = await plansCol.doc(id).get();
    if (!doc.exists) return res.status(404).json({ error: "Plan not found" });

    return res.json({ id: doc.id, ...doc.data() });
  }
);

// PUT /api/plans/:date (create-or-update owner)
router.put(
  "/:date",
  verifyFirebaseToken,
  [
    param("date").isString().custom(isValidDateString),
    body("breakfastRecipeId").optional().isString(),
    body("lunchRecipeId").optional().isString(),
    body("dinnerRecipeId").optional().isString(),
  ],
  validate,
  async (req, res) => {
    const uid = req.user.uid;
    const date = req.params.date;
    const id = planId(uid, date);

    const ref = plansCol.doc(id);
    const snap = await ref.get();

    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

    const payload = {
      ownerId: uid,
      date,
      ...req.body,
      updatedAt: now,
      ...(snap.exists ? {} : { createdAt: now }), // păstrează createdAt
    };

    await ref.set(payload, { merge: true });
    return res.json({ ok: true, id });
  }
);

// POST /api/plans/:date/apply-7
router.post(
  "/:date/apply-7",
  verifyFirebaseToken,
  [param("date").isString().custom(isValidDateString)],
  validate,
  async (req, res) => {
    const uid = req.user.uid;
    const start = req.params.date;

    const srcId = planId(uid, start);
    const srcSnap = await plansCol.doc(srcId).get();
    if (!srcSnap.exists) return res.status(404).json({ error: "Source plan not found" });

    const src = srcSnap.data();
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

    const [y, m, d] = start.split("-").map(Number);
    const startDate = new Date(Date.UTC(y, m - 1, d));

    const batch = firestore.batch();

    for (let i = 0; i < 7; i++) {
      const dt = new Date(startDate);
      dt.setUTCDate(startDate.getUTCDate() + i);

      const yyyy = dt.getUTCFullYear();
      const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
      const dd = String(dt.getUTCDate()).padStart(2, "0");
      const date = `${yyyy}-${mm}-${dd}`;

      const id = planId(uid, date);
      const ref = plansCol.doc(id);

      batch.set(
        ref,
        {
          ownerId: uid,
          date,
          breakfastRecipeId: src.breakfastRecipeId || null,
          lunchRecipeId: src.lunchRecipeId || null,
          dinnerRecipeId: src.dinnerRecipeId || null,
          updatedAt: now,
          createdAt: now,
        },
        { merge: true }
      );
    }

    await batch.commit();
    return res.json({ ok: true });
  }
);

module.exports = router;
