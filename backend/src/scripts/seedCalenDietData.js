const { firestore, firebaseAdmin } = require("../firebaseAdmin");
const { meals, mealPlans, businessSettings, promoCodes } = require("../data/calendietSeedData");

const recipesCol = firestore.collection("recipes");
const mealPlansCol = firestore.collection("mealPlans");
const promoCodesCol = firestore.collection("promoCodes");
const platformSettingsCol = firestore.collection("platformSettings");

async function deleteCollection(collectionRef, label) {
  const snap = await collectionRef.get();
  if (snap.empty) return 0;

  const batchSize = 400;
  let deleted = 0;
  let docs = snap.docs;

  while (docs.length > 0) {
    const batch = firestore.batch();
    docs.slice(0, batchSize).forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    deleted += Math.min(batchSize, docs.length);
    docs = docs.slice(batchSize);
  }

  console.log(`Șterse ${deleted} documente din ${label}.`);
  return deleted;
}

async function seedMeals() {
  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
  const batch = firestore.batch();

  meals.forEach((meal, index) => {
    const { seedId, ...payload } = meal;
    const ref = recipesCol.doc(seedId);
    batch.set(
      ref,
      {
        ...payload,
        source: "calendiet-seed",
        active: true,
        sortOrder: index + 1,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true }
    );
  });

  await batch.commit();
  console.log(`Seed mese: ${meals.length} documente în recipes.`);
}

async function seedPlans() {
  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
  const batch = firestore.batch();

  mealPlans.forEach((plan, index) => {
    const ref = mealPlansCol.doc(plan.id);
    batch.set(
      ref,
      {
        ...plan,
        source: "calendiet-seed",
        sortOrder: plan.sortOrder || index + 1,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true }
    );
  });

  await batch.commit();
  console.log(`Seed planuri: ${mealPlans.length} documente în mealPlans.`);
}


async function seedBusinessSettings() {
  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
  await platformSettingsCol.doc("business").set(
    {
      ...businessSettings,
      source: "calendiet-seed",
      updatedAt: now,
    },
    { merge: true }
  );
  console.log("Seed setări business: platformSettings/business.");
}

async function seedPromoCodes() {
  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();
  const batch = firestore.batch();

  promoCodes.forEach((promo) => {
    const ref = promoCodesCol.doc(promo.code);
    batch.set(
      ref,
      {
        ...promo,
        source: "calendiet-seed",
        createdAt: now,
        updatedAt: now,
      },
      { merge: true }
    );
  });

  await batch.commit();
  console.log(`Seed coduri promo: ${promoCodes.length} documente în promoCodes.`);
}

async function main() {
  const shouldReset = process.argv.includes("--reset");

  console.log("Pornesc seed CalenDiet...");
  console.log(shouldReset ? "Mod reset activ: se șterg recipes, mealPlans și promoCodes înainte de seed." : "Mod upsert: se păstrează documentele existente.");

  if (shouldReset) {
    await deleteCollection(recipesCol, "recipes");
    await deleteCollection(mealPlansCol, "mealPlans");
    await deleteCollection(promoCodesCol, "promoCodes");
  }

  await seedMeals();
  await seedPlans();
  await seedBusinessSettings();
  await seedPromoCodes();

  console.log("Seed CalenDiet finalizat.");
}

main()
  .catch((err) => {
    console.error("Seed CalenDiet a eșuat:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await firebaseAdmin.app().delete().catch(() => {});
  });
