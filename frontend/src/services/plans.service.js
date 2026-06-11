import { apiFetch } from "./api";

// API nou (canonical)
export function getPlan(date) {
  return apiFetch(`/api/plans/${encodeURIComponent(date)}`);
}

export function savePlan(date, payload) {
  return apiFetch(`/api/plans/${encodeURIComponent(date)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function applyPlan7days(date) {
  return apiFetch(`/api/plans/${encodeURIComponent(date)}/apply-7`, {
    method: "POST",
  });
}

export async function getPlanForDate({ ownerId, date }) {
  try {
    // exemplu: dacă tu ai endpoint GET /api/plans/:date și ownerId nu e necesar
    return await apiFetch(`/api/plans/${date}`);
  } catch (e) {
    const msg = (e?.message || "").toLowerCase();
    // IMPORTANT: tratează "not found" ca lipsă de plan, nu eroare
    if (msg.includes("not found") || msg.includes("plan not found")) {
      return null;
    }
    throw e;
  }
}

export function savePlanForDate({ date, ...rest }) {
  const { ownerId, ...payload } = rest;
  return savePlan(date, payload);
}

export async function savePlanForWeek({ startDate, date, ...rest }) {
  const actualDate = startDate || date;
  const { ownerId, ...payload } = rest;
  await savePlan(actualDate, payload);
  return applyPlan7days(actualDate);
}
