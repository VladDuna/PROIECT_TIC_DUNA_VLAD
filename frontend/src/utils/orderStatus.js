export const ORDER_STATUS_OPTIONS = [
  {
    value: "PENDING",
    label: "În așteptare",
    color: "warning",
    description: "Comanda a fost plasată și așteaptă confirmarea administratorului.",
  },
  {
    value: "CONFIRMED",
    label: "Confirmată",
    color: "info",
    description: "Comanda a fost verificată și confirmată.",
  },
  {
    value: "PREPARING",
    label: "În pregătire",
    color: "primary",
    description: "Mesele sunt pregătite pentru livrare.",
  },
  {
    value: "DELIVERED",
    label: "Livrată",
    color: "success",
    description: "Comanda a fost livrată către client.",
  },
  {
    value: "CANCELLED",
    label: "Anulată",
    color: "error",
    description: "Comanda a fost anulată.",
  },
];


export const PAYMENT_STATUS_OPTIONS = [
  {
    value: "UNPAID",
    label: "Neachitată",
    color: "warning",
  },
  {
    value: "PENDING",
    label: "În verificare",
    color: "info",
  },
  {
    value: "PAID",
    label: "Plătită",
    color: "success",
  },
  {
    value: "FAILED",
    label: "Eșuată",
    color: "error",
  },
  {
    value: "REFUNDED",
    label: "Rambursată",
    color: "secondary",
  },
];

export const ORDER_PRIORITY_OPTIONS = [
  { value: "LOW", label: "Scăzută", color: "grey" },
  { value: "NORMAL", label: "Normală", color: "primary" },
  { value: "HIGH", label: "Ridicată", color: "error" },
];

export const ACTIVE_ORDER_FLOW = ["PENDING", "CONFIRMED", "PREPARING", "DELIVERED"];

export function getOrderStatusMeta(status) {
  const normalized = String(status || "PENDING").toUpperCase();
  return (
    ORDER_STATUS_OPTIONS.find((item) => item.value === normalized) ||
    ORDER_STATUS_OPTIONS[0]
  );
}

export function formatOrderStatus(status) {
  return getOrderStatusMeta(status).label;
}

export function getStatusProgressValue(status) {
  const normalized = String(status || "PENDING").toUpperCase();
  if (normalized === "CANCELLED") return 0;

  const index = ACTIVE_ORDER_FLOW.indexOf(normalized);
  if (index < 0) return 0;

  return Math.round(((index + 1) / ACTIVE_ORDER_FLOW.length) * 100);
}

export function isStatusStepDone(currentStatus, stepStatus) {
  const current = String(currentStatus || "PENDING").toUpperCase();
  const step = String(stepStatus || "PENDING").toUpperCase();

  if (current === "CANCELLED") return false;
  return ACTIVE_ORDER_FLOW.indexOf(step) <= ACTIVE_ORDER_FLOW.indexOf(current);
}

export function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}

export function formatOrderDate(value) {
  if (!value) return "—";

  let date;

  if (typeof value === "string") {
    date = new Date(value);
  } else if (typeof value?.toDate === "function") {
    date = value.toDate();
  } else if (typeof value?.toMillis === "function") {
    date = new Date(value.toMillis());
  } else if (typeof value?._seconds === "number") {
    date = new Date(value._seconds * 1000);
  } else if (typeof value?.seconds === "number") {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getPaymentStatusMeta(status) {
  const normalized = String(status || "UNPAID").toUpperCase();
  return (
    PAYMENT_STATUS_OPTIONS.find((item) => item.value === normalized) ||
    PAYMENT_STATUS_OPTIONS[0]
  );
}

export function formatPaymentStatus(status) {
  return getPaymentStatusMeta(status).label;
}

export function getPriorityMeta(priority) {
  const normalized = String(priority || "NORMAL").toUpperCase();
  return (
    ORDER_PRIORITY_OPTIONS.find((item) => item.value === normalized) ||
    ORDER_PRIORITY_OPTIONS[1]
  );
}

export function formatOrderPriority(priority) {
  return getPriorityMeta(priority).label;
}

export function formatPaymentMethod(value) {
  const map = {
    cash: "Numerar la livrare",
    card_on_delivery: "Card la livrare",
    online_mock: "Online mock",
    stripe_test: "Stripe test mode",
  };

  return map[value] || value || "—";
}

export function shortOrderId(id) {
  if (!id) return "—";
  return String(id).slice(0, 8).toUpperCase();
}
