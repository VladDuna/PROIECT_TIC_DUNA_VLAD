const { firebaseAdmin, firestore } = require("../firebaseAdmin");

async function verifyFirebaseToken(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const match = header.match(/^Bearer (.+)$/);
    if (!match) return res.status(401).json({ error: "Missing Bearer token" });

    const decoded = await firebaseAdmin.auth().verifyIdToken(match[1]);
    req.user = { uid: decoded.uid, email: decoded.email || null };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

async function requireAdmin(req, res, next) {
  try {
    const uid = req.user?.uid;
    if (!uid) return res.status(401).json({ error: "Unauthenticated" });

    const snap = await firestore.doc(`users/${uid}`).get();
    const role = snap.exists ? snap.data().role : null;

    if (role !== "admin") return res.status(403).json({ error: "Forbidden (admin only)" });
    return next();
  } catch {
    return res.status(500).json({ error: "Admin check failed" });
  }
}

module.exports = { verifyFirebaseToken, requireAdmin };
