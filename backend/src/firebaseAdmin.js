require("dotenv").config();
const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

function initFirebaseAdmin() {
  if (admin.apps.length) return admin;

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) {
    throw new Error("Missing GOOGLE_APPLICATION_CREDENTIALS in backend/.env");
  }

  const absPath = path.isAbsolute(credPath) ? credPath : path.join(process.cwd(), credPath);
  const serviceAccount = JSON.parse(fs.readFileSync(absPath, "utf8"));

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  return admin;
}

const firebaseAdmin = initFirebaseAdmin();
const firestore = firebaseAdmin.firestore();

module.exports = { firebaseAdmin, firestore };
