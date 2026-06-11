import { getMe, updateMe } from "./users.service";

/**
 * Compat cu codul existent (Recipes.vue) care cheamă addFavorite(uid, recipeId)
 * Mutăm persistarea în backend prin /api/users/me.
 */
export async function addFavorite(_uid, recipeId) {
  const me = await getMe();
  const current = Array.isArray(me?.favorites) ? me.favorites : [];
  if (current.includes(recipeId)) return { ok: true };

  await updateMe({ favorites: [...current, recipeId] });
  return { ok: true };
}

export async function removeFavorite(_uid, recipeId) {
  const me = await getMe();
  const current = Array.isArray(me?.favorites) ? me.favorites : [];
  if (!current.includes(recipeId)) return { ok: true };

  await updateMe({ favorites: current.filter((x) => x !== recipeId) });
  return { ok: true };
}
