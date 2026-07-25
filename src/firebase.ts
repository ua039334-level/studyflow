import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDz20Vj66O3HOfR4HR4IsyQcJ9tczMICIk",
  authDomain: "student-c5792.firebaseapp.com",
  projectId: "student-c5792",
  storageBucket: "student-c5792.firebasestorage.app",
  messagingSenderId: "574687037356",
  appId: "1:574687037356:web:83309aee7ec21d0ea81c09",
  measurementId: "G-KD0R82GM68"
};

// Initialize Firebase
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export Firebase Auth & Firestore instances
export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics setup with browser capability guard
export let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
      console.log("Firebase Analytics initialized successfully.");
    }
  }).catch((err) => {
    console.warn("Firebase Analytics not supported in this environment:", err);
  });
}
