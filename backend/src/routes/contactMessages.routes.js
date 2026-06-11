const { Router } = require("express");
const { body, param, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");

const router = Router();
const contactMessagesCol = firestore.collection("contactMessages");

const CONTACT_STATUSES = ["NEW", "READ", "RESOLVED"];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  return next();
}

function normalizeMessage(doc) {
  return { id: doc.id, ...doc.data() };
}

router.post(
  "/",
  verifyFirebaseToken,
  [
    body("name").isString().trim().isLength({ min: 2, max: 80 }).withMessage("Numele trebuie să aibă între 2 și 80 de caractere."),
    body("email").isEmail().withMessage("Email invalid."),
    body("reason").isString().trim().isLength({ min: 3, max: 80 }).withMessage("Motivul contactului este obligatoriu."),
    body("message").isString().trim().isLength({ min: 10, max: 1500 }).withMessage("Mesajul trebuie să aibă între 10 și 1500 de caractere."),
  ],
  validate,
  async (req, res) => {
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    const payload = {
      userId: req.user.uid,
      userEmail: req.user.email || null,
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      reason: req.body.reason.trim(),
      message: req.body.message.trim(),
      status: "NEW",
      source: "contact_page",
      createdAt: now,
      updatedAt: now,
    };

    const ref = await contactMessagesCol.add(payload);
    const snap = await ref.get();

    return res.status(201).json(normalizeMessage(snap));
  }
);

router.get("/admin/all", verifyFirebaseToken, requireAdmin, async (_req, res) => {
  const snap = await contactMessagesCol.orderBy("createdAt", "desc").limit(200).get();
  const data = snap.docs.map(normalizeMessage);
  return res.json(data);
});

router.patch(
  "/admin/:id/status",
  verifyFirebaseToken,
  requireAdmin,
  [
    param("id").isString().notEmpty(),
    body("status").isIn(CONTACT_STATUSES).withMessage("Status contact invalid."),
    body("adminNote").optional({ nullable: true }).isString().isLength({ max: 500 }),
  ],
  validate,
  async (req, res) => {
    const ref = contactMessagesCol.doc(req.params.id);
    const snap = await ref.get();

    if (!snap.exists) {
      return res.status(404).json({ error: "Mesajul de contact nu există." });
    }

    const updatePayload = {
      status: req.body.status,
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
      updatedBy: req.user.uid,
    };

    if (typeof req.body.adminNote === "string") {
      updatePayload.adminNote = req.body.adminNote.trim();
    }

    await ref.update(updatePayload);
    const updated = await ref.get();

    return res.json(normalizeMessage(updated));
  }
);

module.exports = router;
