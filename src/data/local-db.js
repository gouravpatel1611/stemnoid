// Keeps data in this browser (IndexedDB, because photos do not fit in localStorage's ~5 MB).
import { clean, project } from "./clean";
import { KINDS } from "./db";
import { COMPONENTS, PROJECTS } from "./starter";
import { blobToAddress } from "@/shared/lib/image";

function starter() {
  const pair = ([title, text]) => ({ title, text: Array.isArray(text) ? text.join("\n\n") : text });
  return {
    projects: PROJECTS.map((p, i) => {
      const at = new Date(Date.UTC(2026, 0, 1) - i * 60000).toISOString();
      return project({
        ...p, id: p.slug, created_at: at, updated_at: at,
        parts: p.parts.map(([name, qty, note]) => ({ name, qty, note })), steps: p.steps.map(pair),
        learn: p.learn.join("\n"), explain: p.explain.join("\n"), notes: p.theory.map(pair), faq: p.help.map(pair)
      });
    }),
    components: COMPONENTS.map(([name, pins], i) => ({ id: "c" + i, name, pins }))
  };
}

const open = () => new Promise((resolve, reject) => {
  const request = indexedDB.open("stemnoid", 2);
  request.onupgradeneeded = () => {
    const db = request.result, tx = request.transaction, start = starter();
    for (const kind of KINDS) if (!db.objectStoreNames.contains(kind)) db.createObjectStore(kind, { keyPath: "id" });
    const existing = tx.objectStore("projects").getAll();
    existing.onsuccess = () => { // projects uploaded before this version are kept
      start.projects.forEach(p => tx.objectStore("projects").put(p));
      start.components.forEach(c => tx.objectStore("components").put(c));
      const names = new Set([...start.projects, ...existing.result].map(p => p.cat).filter(Boolean));
      [...names].forEach((name, order) => tx.objectStore("categories").put({ id: "k" + order, name, order }));
    };
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error("Close other STEMNOID tabs, then reload this page."));
});

async function transaction(kinds, mode, work) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(kinds, mode), result = work(tx);
      tx.oncomplete = () => resolve(result);
      tx.onerror = tx.onabort = () => reject(tx.error?.name === "QuotaExceededError"
        ? new Error("This browser's storage is full. Remove some photos or old projects, then try again.") : tx.error);
    });
  } finally { db.close(); }
}

export async function loadAll() {
  const found = await transaction(KINDS, "readonly", tx => Object.fromEntries(KINDS.map(k => [k, tx.objectStore(k).getAll()])));
  return {
    // Pinned first, then newest
    projects: found.projects.result.map(project).sort((a, b) => b.pinned - a.pinned || b.created_at.localeCompare(a.created_at)),
    components: found.components.result.sort((a, b) => a.name.localeCompare(b.name)),
    categories: found.categories.result.sort((a, b) => a.order - b.order)
  };
}

// All-or-nothing write: { projects: { put: [], del: [ids], clear: true }, components: ..., categories: ... }
export async function write(ops) {
  await transaction(Object.keys(ops), "readwrite", tx => {
    for (const [kind, op] of Object.entries(ops)) {
      const store = tx.objectStore(kind);
      if (op.clear) store.clear();
      (op.del || []).forEach(id => store.delete(id));
      (op.put || []).forEach(r => store.put(clean[kind](r)));
    }
  });
  navigator.storage?.persist?.(); // ask the browser not to clear this data when space is low
}

export const saveImage = blobToAddress;
export const loadImage = async address => address;
