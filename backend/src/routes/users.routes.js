const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");

const router = Router();
const usersCol = firestore.collection("users");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

router.get("/me", verifyFirebaseToken, async (req, res) => {
  const uid = req.user.uid;
  const email = req.user.email || null;

  const ref = usersCol.doc(uid);
  const snap = await ref.get();

  if (!snap.exists) {
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    await ref.set(
      { email, role: "user", favorites: [], profile: {}, createdAt: now, updatedAt: now },
      { merge: true }
    );
    const created = await ref.get();
    return res.json({ id: created.id, ...created.data() });
  }

  return res.json({ id: snap.id, ...snap.data() });
});

router.put(
  "/me",
  verifyFirebaseToken,
  [
    body("profile").optional().isObject(),
    body("favorites").optional().isArray(),
    body("addresses").optional().isArray(),
    body("defaultAddressId").optional({ nullable: true }).isString(),
  ],
  validate,
  async (req, res) => {
    if ("role" in req.body) return res.status(400).json({ error: "role cannot be updated here" });

    const uid = req.user.uid;
    const email = req.user.email || null;
    const ref = usersCol.doc(uid);
    const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

    const snap = await ref.get();
    if (!snap.exists) {
      await ref.set({ email, role: "user", favorites: [], profile: {}, createdAt: now }, { merge: true });
    }

    await ref.set({ ...req.body, updatedAt: now }, { merge: true });
    return res.json({ ok: true });
  }
);

router.get("/", verifyFirebaseToken, requireAdmin, async (req, res) => {
  const snap = await usersCol.orderBy("createdAt", "desc").limit(200).get();
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return res.json(data);
});

module.exports = router;
