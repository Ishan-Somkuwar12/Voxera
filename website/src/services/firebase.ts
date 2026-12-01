// Optional Firebase Realtime Database stub — NOT active in Phase 2 / 2.5.
// Phase 2 uses Firebase Hosting only; Phase 3 prioritizes direct ESP32 Web Bluetooth (BLE).

/*
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export function subscribeToGloveData(
  callback: (label: string, confidence: number) => void
) {
  const gestureRef = ref(db, 'glove/gesture');
  return onValue(gestureRef, snapshot => {
    const data = snapshot.val();
    if (data?.label && data?.confidence) {
      callback(data.label, data.confidence);
    }
  });
}
*/

export {};
