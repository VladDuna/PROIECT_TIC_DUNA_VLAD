const { Router } = require("express");
const { body, param, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");

const router = Router();
const newsletterCol = firestore.collection("newsletterSubscribers");

const NEWSLETTER_STATUSES = ["ACTIVE", "UNSUBSCRIBED"];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function normalizeSubscriber(doc) {
  return { id: doc.id, ...doc.data() };
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function emailToDocId(email) {
  return normalizeEmail(email).replace(/[^a-z0-9._-]/gi, "_");
}

router.post(
  "/subscribe",
  [
    body("email").isEmail().withMessage("Email invalid."),
    body("name").optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
    body("source").optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
    body("preferences").optional({ nullable: true }).isObject(),
  ],
  validate,
  async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const docId = emailToDocId(email);
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    const ref = newsletterCol.doc(docId);
    const snap = await ref.get();

    const payload = {
      email,
      name: String(req.body.name || "").trim(),
      source: String(req.body.source || "newsletter_form").trim(),
      preferences: req.body.preferences || {},
      status: "ACTIVE",
      updatedAt: now,
      lastSubscribedAt: now,
    };

    if (!snap.exists) {
      payload.createdAt = now;
      payload.subscriptionCount = 1;
    } else {
      payload.subscriptionCount = Number(snap.data().subscriptionCount || 0) + 1;
    }

    await ref.set(payload, { merge: true });
    const updated = await ref.get();
    return res.status(snap.exists ? 200 : 201).json(normalizeSubscriber(updated));
  }
);

router.get("/admin/all", verifyFirebaseToken, requireAdmin, async (_req, res) => {
  const snap = await newsletterCol.orderBy("updatedAt", "desc").limit(500).get();
  return res.json(snap.docs.map(normalizeSubscriber));
});

router.patch(
  "/admin/:id",
  verifyFirebaseToken,
  requireAdmin,
  [
    param("id").isString().trim().notEmpty(),
    body("status").optional().isIn(NEWSLETTER_STATUSES).withMessage("Status newsletter invalid."),
    body("adminNote").optional({ nullable: true }).isString().trim().isLength({ max: 500 }),
  ],
  validate,
  async (req, res) => {
    const ref = newsletterCol.doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: "Abonatul nu există." });

    const payload = {
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
      updatedBy: req.user.uid,
    };

    if (req.body.status) payload.status = req.body.status;
    if (typeof req.body.adminNote === "string") payload.adminNote = req.body.adminNote.trim();

    await ref.set(payload, { merge: true });
    const updated = await ref.get();
    return res.json(normalizeSubscriber(updated));
  }
);

module.exports = router;
