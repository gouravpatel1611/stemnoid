// Chooses where data is kept: Firebase when firebase-config.js is filled, this browser until then.
// Both files offer: loadAll({ admin }), write(ops), saveImage(blob), loadImage(address)
import { firebaseConfig } from "./firebase-config";

export const KINDS = ["projects", "components", "categories"];
export const testing = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_TEST === "1";
export const online = testing || Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const backend = () => (online ? import("./cloud-db") : import("./local-db"));
export const loadAll = async options => (await backend()).loadAll(options);
export const write = async ops => (await backend()).write(ops);
export const saveImage = async blob => (await backend()).saveImage(blob);
export const loadImage = async address => (await backend()).loadImage(address);
