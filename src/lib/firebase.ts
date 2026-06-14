import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

// Cast to any to prevent strict tsc build-time metadata errors on custom container variants
const metaEnv = (import.meta as any).env || {};

const envConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: metaEnv.VITE_FIREBASE_APP_ID || "",
};

export async function getFirebaseDb(): Promise<Firestore | null> {
  if (db) return db;

  // 1. Prioritize environment variables if they are present
  if (envConfig.projectId && envConfig.apiKey) {
    try {
      if (!getApps().length) {
        app = initializeApp(envConfig);
      } else {
        app = getApp();
      }
      db = getFirestore(app);
      console.log("Firebase initialized successfully via Environment Variables.");
      return db;
    } catch (err) {
      console.warn("Failed to initialize Firebase with environment variables:", err);
    }
  }

  // 2. Fallback to reading the auto-provisioned configuration file if present
  try {
    const response = await fetch("/firebase-applet-config.json");
    if (response.ok) {
      const config = await response.json();
      if (config && config.projectId) {
        if (!getApps().length) {
          app = initializeApp(config);
        } else {
          app = getApp();
        }
        db = getFirestore(app);
        console.log("Firebase initialized successfully via config file.");
        return db;
      }
    }
  } catch (e) {
    // Normal in mock/offline mode
    console.info("Alternative: Using local database fallback mode.");
  }

  return null;
}
