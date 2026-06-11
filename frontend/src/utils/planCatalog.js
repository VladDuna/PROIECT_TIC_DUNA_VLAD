export const presetPlans = [
  {
    id: "weight-loss",
    name: "Weight Loss",
    icon: "mdi-scale-bathroom",
    description: "Plan pentru control caloric, mese bogate în proteine și legume.",
    goal: "Slăbit",
    estimatedCalories: 1500,
    mealsPerDay: 3,
    estimatedPricePerDay: 79,
    priceOptions: [
      { days: 1, label: "1 zi", price: 79 },
      { days: 5, label: "5 zile", price: 375 },
      { days: 7, label: "7 zile", price: 515 },
    ],
    examples: ["Salată low-carb cu pui", "Supă cremă de linte", "Somon cu broccoli"],
    benefits: ["control caloric", "mese sățioase", "aport bun de proteine"],
    guidance: "Caută mese cu densitate calorică moderată, proteine suficiente și multe legume.",
  },
  {
    id: "balanced",
    name: "Balanced",
    icon: "mdi-food-apple-outline",
    description: "Plan flexibil pentru menținere și echilibru, cu mese variate.",
    goal: "Menținere",
    estimatedCalories: 2000,
    mealsPerDay: 3,
    estimatedPricePerDay: 86,
    priceOptions: [
      { days: 1, label: "1 zi", price: 86 },
      { days: 5, label: "5 zile", price: 410 },
      { days: 7, label: "7 zile", price: 565 },
    ],
    examples: ["Bowl cu pui și quinoa", "Paste integrale cu legume", "Toast cu avocado"],
    benefits: ["varietate", "menținere", "ușor de personalizat"],
    guidance: "Alege mese variate, cu proteine, carbohidrați complecși, fibre și grăsimi moderate.",
  },
  {
    id: "high-protein",
    name: "High Protein",
    icon: "mdi-arm-flex-outline",
    description: "Plan orientat către aport proteic ridicat, util pentru persoane active.",
    goal: "Masă musculară",
    estimatedCalories: 2400,
    mealsPerDay: 4,
    estimatedPricePerDay: 99,
    priceOptions: [
      { days: 1, label: "1 zi", price: 99 },
      { days: 5, label: "5 zile", price: 475 },
      { days: 7, label: "7 zile", price: 655 },
    ],
    examples: ["Vită cu cartof dulce", "Pui cu quinoa", "Gustare proteică cu iaurt"],
    benefits: ["proteine ridicate", "recuperare", "mese consistente"],
    guidance: "Prioritizează mesele cu proteine ridicate și urmărește ca totalul zilnic să nu fie prea scăzut caloric.",
  },
  {
    id: "vegetarian",
    name: "Vegetarian",
    icon: "mdi-leaf",
    description: "Plan fără carne, bazat pe surse vegetale de proteine, fibre și cereale integrale.",
    goal: "Vegetarian",
    estimatedCalories: 1900,
    mealsPerDay: 3,
    estimatedPricePerDay: 82,
    priceOptions: [
      { days: 1, label: "1 zi", price: 82 },
      { days: 5, label: "5 zile", price: 390 },
      { days: 7, label: "7 zile", price: 540 },
    ],
    examples: ["Curry cu tofu și năut", "Paste integrale mediteraneene", "Wrap cu hummus"],
    benefits: ["fără carne", "fibre ridicate", "proteine vegetale"],
    guidance: "Caută mese fără carne și verifică aportul de proteine, fibre și varietatea ingredientelor.",
  },
  {
    id: "low-carb",
    name: "Low Carb",
    icon: "mdi-nutrition",
    description: "Plan cu aport redus de carbohidrați și accent pe proteine și legume.",
    goal: "Low carb",
    estimatedCalories: 1750,
    mealsPerDay: 3,
    estimatedPricePerDay: 89,
    priceOptions: [
      { days: 1, label: "1 zi", price: 89 },
      { days: 5, label: "5 zile", price: 425 },
      { days: 7, label: "7 zile", price: 590 },
    ],
    examples: ["Omletă cu spanac", "Salată low-carb cu pui", "Creveți cu legume"],
    benefits: ["carbohidrați reduși", "proteine bune", "mese ușoare"],
    guidance: "Alege mese cu carbohidrați reduși, dar păstrează suficiente fibre și grăsimi bune.",
  },
  {
    id: "office-lifestyle",
    name: "Office Lifestyle",
    icon: "mdi-briefcase-outline",
    description: "Plan pentru persoane ocupate, cu mese ușor de consumat la birou.",
    goal: "Program ocupat",
    estimatedCalories: 1850,
    mealsPerDay: 3,
    estimatedPricePerDay: 84,
    priceOptions: [
      { days: 1, label: "1 zi", price: 84 },
      { days: 5, label: "5 zile", price: 399 },
      { days: 7, label: "7 zile", price: 549 },
    ],
    examples: ["Overnight oats", "Wrap cu hummus", "Bowl cu pui și quinoa"],
    benefits: ["rapid", "ușor de livrat", "potrivit pentru birou"],
    guidance: "Combină mese ușor de transportat cu gustări proteice și opțiuni care nu necesită pregătire suplimentară.",
  },
];

export function getPlanById(id, plans = presetPlans) {
  if (!id) return null;
  return plans.find((plan) => plan.id === id) || presetPlans.find((plan) => plan.id === id) || null;
}

export function getSelectedPlanId() {
  return localStorage.getItem("calendiet.selectedPlan") || null;
}

export function saveSelectedPlanId(id) {
  if (!id) return;
  localStorage.setItem("calendiet.selectedPlan", id);
}

export function clearSelectedPlanId() {
  localStorage.removeItem("calendiet.selectedPlan");
}

export function formatPlanPrice(value) {
  return `${Number(value || 0).toFixed(2)} lei`;
}
