import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyByLZvT88WhHeEoalNQ94DgdhWGbHjDTYo",
  authDomain: "voting-system-6ee2e.firebaseapp.com",
  projectId: "voting-system-6ee2e",
  storageBucket: "voting-system-6ee2e.firebasestorage.app",
  messagingSenderId: "490300407268",
  appId: "1:490300407268:web:2286c76784ae2ad39a5bf1"
});

export const auth = getAuth(app);
export const db = getFirestore(app);
