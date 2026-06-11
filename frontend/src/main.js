import { createApp } from "vue";
import { createPinia } from "pinia";
import router from "./router";
import App from "./App.vue";

import vuetify from "./plugins/vuetify";

import "@mdi/font/css/materialdesignicons.css";
import "./style.css";

import { useAuthStore } from "./stores/auth";

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);

// IMPORTANT: inițializează auth înainte de router guards corecte
const auth = useAuthStore(pinia);
auth.init();

app.use(vuetify);
app.use(router);

app.mount("#app");
