const { faker } = require("@faker-js/faker");
const { firestore, firebaseAdmin } = require("../firebaseAdmin");

const recipesCol = firestore.collection("recipes");

function randomSubset(arr, min = 1) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, min);
}

async function seedRecipes(count = 20) {
  console.log(`🌱 Seeding ${count} meals...`);

  const now = firebaseAdmin.firestore.FieldValue.serverTimestamp();

  for (let i = 0; i < count; i++) {
    const recipe = {
      name: faker.food.dish(),
      description: faker.lorem.sentences(2),
      price: faker.number.int({ min: 24, max: 58 }),
      calories: faker.number.int({ min: 150, max: 800 }),
      protein: faker.number.int({ min: 5, max: 60 }),
      carbs: faker.number.int({ min: 10, max: 100 }),
      fiber: faker.number.int({ min: 1, max: 20 }),
      mealTypes: randomSubset(["breakfast", "lunch", "dinner"]),
      ingredients: Array.from({ length: faker.number.int({ min: 3, max: 7 }) }, () =>
        faker.food.ingredient()
      ),
      steps: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
        faker.lorem.sentence()
      ),
      imageUrl: "",
      createdAt: now,
      updatedAt: now,
    };

    await recipesCol.add(recipe);
    console.log(`✔ Meal ${i + 1} added`);
  }

  console.log("✅ Seed completed");
  process.exit(0);
}

seedRecipes(25).catch(err => {
  console.error("❌ Seed failed", err);
  process.exit(1);
});
