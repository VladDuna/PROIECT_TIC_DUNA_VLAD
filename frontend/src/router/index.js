import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";
import Recipes from "../pages/Recipes.vue";
import Plan from "../pages/Plan.vue";
import Plans from "../pages/Plans.vue";
import PlanDetails from "../pages/PlanDetails.vue";
import PlanQuiz from "../pages/PlanQuiz.vue";
import Admin from "../pages/Admin.vue";
import AdminPlans from "../pages/AdminPlans.vue";
import AdminNewsletter from "../pages/AdminNewsletter.vue";
import AdminSettings from "../pages/AdminSettings.vue";
import AdminPromoCodes from "../pages/AdminPromoCodes.vue";
import RecipeDetails from "../pages/RecipeDetails.vue";
import Favorites from "../pages/Favorites.vue";
import Profile from "../pages/Profile.vue";
import Cart from "../pages/Cart.vue";
import Checkout from "../pages/Checkout.vue";
import Orders from "../pages/Orders.vue";
import OrderReceipt from "../pages/OrderReceipt.vue";
import OrderSuccess from "../pages/OrderSuccess.vue";
import PaymentSuccess from "../pages/PaymentSuccess.vue";
import PaymentCancel from "../pages/PaymentCancel.vue";
import HowItWorks from "../pages/HowItWorks.vue";
import About from "../pages/About.vue";
import Contact from "../pages/Contact.vue";
import Addresses from "../pages/Addresses.vue";

const routes = [
  { path: "/login", name: "login", component: Login, meta: { public: true, guestOnly: true } },
  { path: "/register", name: "register", component: Register, meta: { public: true, guestOnly: true } },

  { path: "/", name: "home", component: Home, meta: { requiresAuth: true } },
  { path: "/recipes", name: "recipes", component: Recipes, meta: { requiresAuth: true } },
  { path: "/menu", redirect: { name: "recipes" } },
  { path: "/meniu", redirect: { name: "recipes" } },
  { path: "/retete", redirect: { name: "recipes" } },
  { path: "/recipes/:id", name: "recipeDetails", component: RecipeDetails, meta: { requiresAuth: true } },
  { path: "/plans", name: "plans", component: Plans, meta: { requiresAuth: true } },
  { path: "/plans/quiz", name: "planQuiz", component: PlanQuiz, meta: { requiresAuth: true } },
  { path: "/quiz-recomandare", redirect: { name: "planQuiz" } },
  { path: "/plans/:id", name: "planDetails", component: PlanDetails, meta: { requiresAuth: true } },
  { path: "/planuri", redirect: { name: "plans" } },
  { path: "/plan", name: "plan", component: Plan, meta: { requiresAuth: true } },
  { path: "/cart", name: "cart", component: Cart, meta: { requiresAuth: true } },
  { path: "/checkout", name: "checkout", component: Checkout, meta: { requiresAuth: true } },
  { path: "/orders", name: "orders", component: Orders, meta: { requiresAuth: true } },
  { path: "/orders/:id/receipt", name: "orderReceipt", component: OrderReceipt, meta: { requiresAuth: true, hideShell: true } },
  { path: "/comenzi", redirect: { name: "orders" } },
  { path: "/orders/success/:id", name: "orderSuccess", component: OrderSuccess, meta: { requiresAuth: true } },
  { path: "/payment/success", name: "paymentSuccess", component: PaymentSuccess, meta: { requiresAuth: true } },
  { path: "/payment/cancel", name: "paymentCancel", component: PaymentCancel, meta: { requiresAuth: true } },
  { path: "/profile", name: "profile", component: Profile, meta: { requiresAuth: true } },
  { path: "/addresses", name: "addresses", component: Addresses, meta: { requiresAuth: true } },
  { path: "/adrese", redirect: { name: "addresses" } },
  { path: "/favorites", name: "favorites", component: Favorites, meta: { requiresAuth: true } },
  { path: "/cum-functioneaza", name: "howItWorks", component: HowItWorks, meta: { requiresAuth: true } },
  { path: "/how-it-works", redirect: { name: "howItWorks" } },
  { path: "/despre", name: "about", component: About, meta: { requiresAuth: true } },
  { path: "/about", redirect: { name: "about" } },
  { path: "/contact", name: "contact", component: Contact, meta: { requiresAuth: true } },

  { path: "/admin", name: "admin", component: Admin, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: "/admin/plans", name: "adminPlans", component: AdminPlans, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: "/admin/newsletter", name: "adminNewsletter", component: AdminNewsletter, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: "/admin/settings", name: "adminSettings", component: AdminSettings, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: "/admin/promo-codes", name: "adminPromoCodes", component: AdminPromoCodes, meta: { requiresAuth: true, requiresAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.public) return true;

  // dacă încă se încarcă auth state, nu forța redirect
  if (auth.loading) return true;

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login" };
  }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: "home" };
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: "home" };
  }

  return true;
});

export default router;
