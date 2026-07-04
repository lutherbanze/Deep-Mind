// js/firebase-init.js
// Inicialização opcional do Firebase (Analytics) para a versão publicada em
// Firebase Hosting. Usa o CDN modular do Firebase — sem passo de build.
//
// NÃO bloqueia o app: é um módulo (deferido) e está envolto em try/catch.
// Se falhar (offline, bloqueador de anúncios, etc.), o resto da PWA continua
// a funcionar normalmente em modo local.
//
// Nota: a apiKey de uma app WEB do Firebase NÃO é um segredo — destina-se a ir
// no cliente. A segurança vem das Firebase Security Rules e dos domínios
// autorizados, não desta chave. É seguro tê-la num repositório público.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAnalytics,
  isSupported,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyCKeeQKLgwFG90XojZ9Bosf5fgfySzJJ2E",
  authDomain: "lubaeducation.firebaseapp.com",
  projectId: "lubaeducation",
  storageBucket: "lubaeducation.firebasestorage.app",
  messagingSenderId: "22004874578",
  appId: "1:22004874578:web:1c07f9706abf086b1cce8b",
  measurementId: "G-TS4YK9PR2Z",
};

try {
  const app = initializeApp(firebaseConfig);
  if (await isSupported()) {
    getAnalytics(app);
    console.log("[firebase] Analytics ativo.");
  }
} catch (err) {
  console.warn("[firebase] inicialização ignorada:", err);
}
