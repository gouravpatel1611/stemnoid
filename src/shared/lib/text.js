export const lines = t => String(t || "").split("\n").map(s => s.trim()).filter(Boolean);
export const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
export const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const plural = (n, word) => `${n} ${n === 1 ? word : word.endsWith("y") ? word.slice(0, -1) + "ies" : word + "s"}`;
export const day = iso => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const now = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
