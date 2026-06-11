const { Router } = require("express");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken } = require("../middlewares/auth");

const router = Router();
const usersCol = firestore.collection("users");

router.post("/bootstrap", verifyFirebaseToken, async (req, res) => {
  const secret = req.headers["x-admin-secret"];
  if (!secret || secret !== process.env.ADMIN_BOOTSTRAP_SECRET) {
    return res.status(403).json({ error: "Invalid bootstrap secret" });
  }

  const uid = req.user.uid;
  const email = req.user.email || null;
  const ref = usersCol.doc(uid);
  const snap = await ref.get();

  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

  if (!snap.exists) {
    await ref.set({ email, role: "admin", favorites: [], profile: {}, createdAt: now, updatedAt: now }, { merge: true });
  } else {
    await ref.set({ role: "admin", updatedAt: now }, { merge: true });
  }

  return res.json({ ok: true, role: "admin" });
});

module.exports = router;
