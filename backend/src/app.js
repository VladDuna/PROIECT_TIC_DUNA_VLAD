const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");

const healthRoutes = require("./routes/health.routes");
const recipesRoutes = require("./routes/recipes.routes");
const plansRoutes = require("./routes/plans.routes");
const mealPlansRoutes = require("./routes/mealPlans.routes");
const usersRoutes = require("./routes/users.routes");
const adminRoutes = require("./routes/admin.routes");
const ordersRoutes = require("./routes/orders.routes");
const contactMessagesRoutes = require("./routes/contactMessages.routes");
const paymentsRoutes = require("./routes/payments.routes");
const newsletterRoutes = require("./routes/newsletter.routes");
const platformSettingsRoutes = require("./routes/platformSettings.routes");
const promoCodesRoutes = require("./routes/promoCodes.routes");

const app = express();

// Middleware
app.use(cors());
app.use(morgan("dev"));
app.use(helmet());

// Stripe webhook needs the raw request body and must be mounted before express.json().
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), paymentsRoutes.webhookHandler);

app.use(express.json());

// Routes
app.use("/health", healthRoutes);
app.use("/api/recipes", recipesRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/meal-plans", mealPlansRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/contact-messages", contactMessagesRoutes);
app.use("/api/payments", paymentsRoutes.router);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/platform-settings", platformSettingsRoutes);
app.use("/api/promo-codes", promoCodesRoutes);

module.exports = app;
