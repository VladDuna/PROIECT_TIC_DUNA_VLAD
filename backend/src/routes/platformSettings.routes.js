const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken, requireAdmin } = require("../middlewares/auth");
const { DEFAULT_BUSINESS_SETTINGS, getBusinessSettings, normalizeBusinessSettings } = require("../utils/pricing");

const router = Router();
const settingsRef = firestore.collection("platformSettings").doc("business");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

const settingsValidators = [
  body("minimumOrder").optional().isNumeric().withMessage("Pragul de comandă minimă trebuie să fie numeric."),
  body("freeDeliveryThreshold").optional().isNumeric().withMessage("Pragul de livrare gratuită trebuie să fie numeric."),
  body("reducedDeliveryThreshold").optional().isNumeric().withMessage("Pragul de livrare redusă trebuie să fie numeric."),
  body("standardDeliveryThreshold").optional().isNumeric().withMessage("Pragul de livrare standard trebuie să fie numeric."),
  body("lowOrderDeliveryFee").optional().isNumeric().withMessage("Taxa de livrare pentru comenzi mici trebuie să fie numerică."),
  body("standardDeliveryFee").optional().isNumeric().withMessage("Taxa standard de livrare trebuie să fie numerică."),
  body("reducedDeliveryFee").optional().isNumeric().withMessage("Taxa redusă de livrare trebuie să fie numerică."),
  body("serviceFeePercent").optional().isNumeric().withMessage("Taxa de serviciu procentuală trebuie să fie numerică."),
  body("minimumServiceFee").optional().isNumeric().withMessage("Taxa minimă de serviciu trebuie să fie numerică."),
  body("maximumServiceFee").optional().isNumeric().withMessage("Taxa maximă de serviciu trebuie să fie numerică."),
  body("packagingFeePerItem").optional().isNumeric().withMessage("Taxa de ambalare/produs trebuie să fie numerică."),
  body("maximumPackagingFee").optional().isNumeric().withMessage("Taxa maximă de ambalare trebuie să fie numerică."),
  body("weatherFeeEnabled").optional().isBoolean().withMessage("Activarea taxei de vreme trebuie să fie boolean."),
  body("weatherFee").optional().isNumeric().withMessage("Taxa de vreme trebuie să fie numerică."),
  body("weatherFeeMessage").optional().isString().trim().isLength({ max: 180 }).withMessage("Mesajul pentru taxa de vreme este prea lung."),
];

router.get("/business", verifyFirebaseToken, async (req, res) => {
  const settings = await getBusinessSettings(firestore);
  return res.json({ ...DEFAULT_BUSINESS_SETTINGS, ...settings });
});

router.patch(
  "/business",
  verifyFirebaseToken,
  requireAdmin,
  settingsValidators,
  validate,
  async (req, res) => {
    const current = await getBusinessSettings(firestore);
    const next = normalizeBusinessSettings({ ...current, ...req.body });

    await settingsRef.set(
      {
        ...next,
        updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
        updatedBy: req.user.uid,
      },
      { merge: true }
    );

    return res.json(next);
  }
);

router.post("/business/reset", verifyFirebaseToken, requireAdmin, async (req, res) => {
  const payload = normalizeBusinessSettings(DEFAULT_BUSINESS_SETTINGS);

  await settingsRef.set(
    {
      ...payload,
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
      updatedBy: req.user.uid,
    },
    { merge: true }
  );

  return res.json(payload);
});

module.exports = router;
