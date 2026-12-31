import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore/lite";
import { firebaseConfig } from "./firebase-config";
import { testing } from "./db";

const app = initializeApp(testing ? { apiKey: "demo", projectId: "demo-stemnoid" } : firebaseConfig);
export const store = getFirestore(app);
if (testing) connectFirestoreEmulator(store, "127.0.0.1", 8080);

// The sign-in code is only downloaded for the admin
let ready;
export const loadAuth = () => (ready ??= import("firebase/auth").then(lib => {
  const auth = lib.getAuth(app);
  if (testing) lib.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  return { lib, auth };
}));
