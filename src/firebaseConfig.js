// ============================================================
//  firebaseConfig.js
//  Replace the values below with YOUR Firebase project details.
//  Steps:
//    1. Go to https://console.firebase.google.com
//    2. Create a project → Add a Web App
//    3. Copy the firebaseConfig object Firebase gives you
//    4. Paste the values here
//    5. In Firebase Console → Firestore Database → Create database
// ============================================================

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore Database and export it
const db = getFirestore(app);

export { db };
