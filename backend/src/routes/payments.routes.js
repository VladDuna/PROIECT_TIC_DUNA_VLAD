const path = require("path");
const dotenv = require("dotenv");
const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { verifyFirebaseToken } = require("../middlewares/auth");

// Extra safety: make sure Stripe routes can see backend/.env even if the server
// is started from another folder or dotenv was loaded too late elsewhere.
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../../.env"), override: false });
dotenv.config({ path: path.resolve(process.cwd(), "backend/.env"), override: false });

const router = Router();
const ordersCol = firestore.collection("orders");

const DEFAULT_CLIENT_URL = "http://localhost:5173";
const DEFAULT_CURRENCY = "ron";

function getStripeClient() {
  const secretKey = String(process.env.STRIPE_SECRET_KEY || "").trim();
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY lipseste din backend/.env sau backend-ul nu a fost repornit dupa modificarea .env.");
  }

  if (!secretKey.startsWith("sk_test_") && !secretKey.startsWith("sk_live_")) {
    throw new Error("STRIPE_SECRET_KEY nu pare valida. Cheia trebuie sa inceapa cu sk_test_ pentru test mode.");
  }

  let Stripe;
  try {
    Stripe = require("stripe");
  } catch (error) {
    const missingStripeError = new Error(
      "Pachetul stripe nu este instalat in backend. Ruleaza: cd backend && npm install stripe"
    );
    missingStripeError.cause = error;
    throw missingStripeError;
  }

  return new Stripe(secretKey, {
    apiVersion: "2026-05-27.dahlia",
  });
}

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  return next();
}

function normalizeClientUrl() {
  return (process.env.CLIENT_URL || process.env.FRONTEND_URL || DEFAULT_CLIENT_URL).replace(/\/$/, "");
}

function normalizeCurrency() {
  return String(process.env.STRIPE_CURRENCY || DEFAULT_CURRENCY).toLowerCase().trim();
}

function toStripeAmount(value) {
  const numberValue = Number(value || 0);
  if (!Number.isFinite(numberValue) || numberValue <= 0) return 0;
  return Math.round(numberValue * 100);
}

function getSafeImageUrl(value) {
  const url = String(value || "").trim();
  if (!/^https?:\/\//i.test(url)) return null;
  return url;
}

function buildFeeLineItem(name, amount, metadata = {}) {
  const unitAmount = toStripeAmount(amount);
  if (unitAmount <= 0) return null;

  return {
    quantity: 1,
    price_data: {
      currency: normalizeCurrency(),
      unit_amount: unitAmount,
      product_data: {
        name,
        metadata,
      },
    },
  };
}

function buildLineItems(order) {
  const items = Array.isArray(order.items) ? order.items : [];
  const currency = normalizeCurrency();
  const promoDiscount = Number(order.promoDiscount ?? order.pricing?.promoDiscount ?? 0);

  // Stripe nu acceptă line item-uri negative. Dacă există reducere promo, trimitem
  // un singur line item cu totalul final al comenzii, iar detaliile rămân în aplicație/receipt.
  if (promoDiscount > 0) {
    const finalAmount = toStripeAmount(order.total || order.pricing?.total || 0);
    if (finalAmount <= 0) return [];

    return [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: finalAmount,
          product_data: {
            name: `Comanda CalenDiet${order.promoCode ? ` - cod ${order.promoCode}` : ""}`,
            metadata: {
              type: "order_total_with_promo",
              promoCode: order.promoCode || "",
              promoDiscount: String(promoDiscount),
            },
          },
        },
      },
    ];
  }

  const lineItems = items
    .map((item) => {
      const quantity = Math.max(1, Number(item.quantity || 1));
      const unitAmount = toStripeAmount(item.price);
      if (unitAmount <= 0) return null;

      const imageUrl = getSafeImageUrl(item.imageUrl);
      const productData = {
        name: String(item.name || "Produs CalenDiet").slice(0, 180),
        metadata: {
          type: item.type || "meal",
          mealId: item.mealId || "",
          planId: item.planId || "",
        },
      };

      if (imageUrl) productData.images = [imageUrl];

      return {
        quantity,
        price_data: {
          currency,
          unit_amount: unitAmount,
          product_data: productData,
        },
      };
    })
    .filter(Boolean);

  const smallOrderFee = Number(order.smallOrderFee ?? order.pricing?.smallOrderFee ?? 0);
  const serviceFee = Number(order.serviceFee ?? order.pricing?.serviceFee ?? 0);
  const packagingFee = Number(order.packagingFee ?? order.pricing?.packagingFee ?? 0);
  const weatherFee = Number(order.weatherFee ?? order.pricing?.weatherFee ?? 0);
  const deliveryFee = Number(order.deliveryFee ?? order.pricing?.deliveryFee ?? 0);

  const smallOrderFeeItem = buildFeeLineItem("Taxa comanda mica", smallOrderFee, { type: "small_order_fee" });
  const serviceFeeItem = buildFeeLineItem("Taxa serviciu", serviceFee, { type: "service_fee" });
  const packagingFeeItem = buildFeeLineItem("Taxa ambalare", packagingFee, { type: "packaging_fee" });
  const weatherFeeItem = buildFeeLineItem("Taxa conditii speciale", weatherFee, { type: "weather_fee" });
  const deliveryFeeItem = buildFeeLineItem("Taxa livrare", deliveryFee, { type: "delivery_fee" });

  if (smallOrderFeeItem) lineItems.push(smallOrderFeeItem);
  if (serviceFeeItem) lineItems.push(serviceFeeItem);
  if (packagingFeeItem) lineItems.push(packagingFeeItem);
  if (weatherFeeItem) lineItems.push(weatherFeeItem);
  if (deliveryFeeItem) lineItems.push(deliveryFeeItem);

  return lineItems;
}

function orderToResponse(doc) {
  return { id: doc.id, ...doc.data() };
}

function stripeStatusPayloadFromSession(session, currentOrder = {}) {
  const payload = {
    paymentMethod: "stripe_test",
    paymentProvider: "stripe",
    stripeCheckoutSessionId: session.id,
    stripePaymentIntentId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || currentOrder.stripePaymentIntentId || "",
    stripeSessionStatus: session.status || "",
    stripePaymentStatus: session.payment_status || "",
    updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
  };

  if (session.payment_status === "paid") {
    payload.paymentStatus = "PAID";
    payload.paidAt = firebaseAdmin.firestore.FieldValue.serverTimestamp();
    payload.status = currentOrder.status === "PENDING" ? "CONFIRMED" : currentOrder.status || "CONFIRMED";
    payload.stripeLastEvent = "checkout_session_paid";
  } else if (session.status === "expired" || session.payment_status === "unpaid") {
    payload.paymentStatus = currentOrder.paymentStatus === "PAID" ? "PAID" : "FAILED";
    payload.stripeLastEvent = session.status === "expired" ? "checkout_session_expired" : "checkout_session_unpaid";
  }

  return payload;
}

async function markOrderFromSession(session) {
  const orderId = session?.metadata?.orderId;
  if (!orderId) return null;

  const ref = ordersCol.doc(orderId);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const order = snap.data();
  await ref.set(stripeStatusPayloadFromSession(session, order), { merge: true });

  const updated = await ref.get();
  return orderToResponse(updated);
}

async function markStripeOrderCancelledByUser(orderId, uid) {
  const ref = ordersCol.doc(orderId);
  const snap = await ref.get();
  if (!snap.exists) {
    const error = new Error("Comanda nu exista.");
    error.statusCode = 404;
    throw error;
  }

  const order = snap.data();
  if (order.userId !== uid) {
    const error = new Error("Nu poti modifica aceasta comanda.");
    error.statusCode = 403;
    throw error;
  }

  if ((order.paymentStatus || "UNPAID") === "PAID") {
    return orderToResponse(snap);
  }

  await ref.set(
    {
      paymentMethod: "stripe_test",
      paymentProvider: "stripe",
      paymentStatus: "FAILED",
      stripeLastEvent: "user_returned_from_stripe_cancel",
      updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  const updated = await ref.get();
  return orderToResponse(updated);
}

router.get("/config", verifyFirebaseToken, (req, res) => {
  return res.json({
    stripeEnabled: Boolean(String(process.env.STRIPE_SECRET_KEY || "").trim()),
    currency: normalizeCurrency().toUpperCase(),
  });
});

router.post(
  "/create-checkout-session",
  verifyFirebaseToken,
  [body("orderId").isString().trim().notEmpty().withMessage("ID-ul comenzii este obligatoriu.")],
  validate,
  async (req, res) => {
    try {
      const stripe = getStripeClient();
      const orderId = req.body.orderId.trim();
      const ref = ordersCol.doc(orderId);
      const snap = await ref.get();

      if (!snap.exists) return res.status(404).json({ error: "Comanda nu exista." });

      const order = snap.data();
      if (order.userId !== req.user.uid) {
        return res.status(403).json({ error: "Nu poti plati aceasta comanda." });
      }

      if ((order.paymentStatus || "UNPAID") === "PAID") {
        return res.status(400).json({ error: "Comanda este deja platita." });
      }

      if ((order.status || "PENDING") === "CANCELLED") {
        return res.status(400).json({ error: "Comanda anulata nu poate fi platita." });
      }

      const lineItems = buildLineItems(order);
      if (lineItems.length === 0) {
        return res.status(400).json({ error: "Comanda nu are produse valide pentru plata online." });
      }

      const clientUrl = normalizeClientUrl();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: lineItems,
        client_reference_id: orderId,
        customer_email: order.customer?.email || req.user.email || undefined,
        success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/payment/cancel?orderId=${encodeURIComponent(orderId)}`,
        metadata: {
          orderId,
          userId: req.user.uid,
          app: "CalenDiet",
        },
      });

      await ref.set(
        {
          paymentMethod: "stripe_test",
          paymentStatus: "PENDING",
          paymentProvider: "stripe",
          stripeCheckoutSessionId: session.id,
          stripeSessionStatus: session.status || "open",
          stripePaymentStatus: session.payment_status || "unpaid",
          stripePaymentAttempts: Number(order.stripePaymentAttempts || 0) + 1,
          stripeLastEvent: "checkout_session_created",
          updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return res.json({ id: session.id, url: session.url, orderId });
    } catch (error) {
      console.error("Stripe Checkout error", error);
      return res.status(500).json({ error: error.message || "Nu s-a putut initializa plata Stripe." });
    }
  }
);

router.post(
  "/mark-cancelled",
  verifyFirebaseToken,
  [body("orderId").isString().trim().notEmpty().withMessage("ID-ul comenzii este obligatoriu.")],
  validate,
  async (req, res) => {
    try {
      const order = await markStripeOrderCancelledByUser(req.body.orderId.trim(), req.user.uid);
      return res.json(order);
    } catch (error) {
      console.error("Stripe cancel mark error", error);
      return res.status(error.statusCode || 500).json({ error: error.message || "Nu s-a putut marca plata ca nefinalizata." });
    }
  }
);

router.get("/checkout-session/:sessionId", verifyFirebaseToken, async (req, res) => {
  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ["payment_intent"],
    });

    if (session.metadata?.userId !== req.user.uid) {
      return res.status(403).json({ error: "Sesiunea de plata nu apartine utilizatorului curent." });
    }

    const order = await markOrderFromSession(session);

    return res.json({
      sessionId: session.id,
      status: session.status,
      paymentStatus: session.payment_status,
      orderId: session.metadata?.orderId || order?.id || "",
      order,
    });
  } catch (error) {
    console.error("Stripe session verify error", error);
    return res.status(500).json({ error: error.message || "Nu s-a putut verifica plata Stripe." });
  }
});

async function webhookHandler(req, res) {
  const stripe = getStripeClient();
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(400).send("Missing STRIPE_WEBHOOK_SECRET");
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature error", error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      await markOrderFromSession(event.data.object);
    }

    if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;
      if (orderId) {
        await ordersCol.doc(orderId).set(
          {
            paymentStatus: "FAILED",
            stripeLastEvent: event.type,
            updatedAt: firebaseAdmin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }
    }

    return res.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handling error", error);
    return res.status(500).send("Webhook handler failed");
  }
}

module.exports = { router, webhookHandler };
