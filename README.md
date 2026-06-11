PROIECT TIC – Meal Planner (Vue + Node + Firebase)

  Aplicație web pentru gestionarea rețetelor și planificarea meselor pe zile, cu autentificare Firebase și roluri (user/admin). Arhitectură pe două componente:

  Frontend: Vue 3 + Vite + Vuetify + Pinia

  Backend: Node.js + Express (API REST) + Firebase Admin (Firestore)

  Funcționalități principale

  Autentificare

  Register/Login/Logout prin Firebase Auth.

  La primul login, backend-ul inițializează automat documentul utilizatorului în users/{uid} (endpoint GET /api/users/me).

  Rețete

  Listare rețete (sortare după câmp, implicit createdAt desc).

  Detalii rețetă.

  Filtrare în UI (componentă dedicată).

  Admin: CRUD complet pe rețete.

  Favorite

  User-ul poate adăuga/șterge rețete favorite (persistate în users/{uid}.favorites).

  Daily plan

  Fiecare user are planuri zilnice în colecția dailyPlans, cu document id de forma: uid_YYYY-MM-DD.

  Creare/actualizare plan pe o zi.

  “Apply-7”: copierea planului de pe o zi pe următoarele 7 zile (batch write).

  Admin

  Pagina /admin (guard pe rol) cu tab-uri pentru:

  Gestionare rețete (CRUD)

  Listare utilizatori (limit 200, sortare după createdAt desc)

  Tehnologii / Stack

  Frontend: Vue 3, Vue Router, Pinia, Vuetify, Firebase JS SDK

  Backend: Express, firebase-admin, express-validator, helmet, morgan, cors, dotenv

  DB: Cloud Firestore + reguli în firestore.rules

  Structura proiectului (relevant)

  backend/src/app.js – middleware + rute

  backend/src/routes/* – rute API (recipes, plans, users, admin, health)

  backend/src/middlewares/auth.js – verificare token Firebase + guard admin (role în Firestore)

  backend/src/firebaseAdmin.js – inițializare Firebase Admin din service account JSON

  frontend/src/services/api.js – wrapper fetch care atașează Authorization: Bearer <idToken>

  frontend/src/stores/auth.js – auth state + favorites + rol

  frontend/src/router/index.js – route guards (auth/admin/guest)