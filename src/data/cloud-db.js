// Keeps data in Firebase (Cloud Firestore). Photos are documents of their own in "images", because
// Firebase's file storage needs a paid plan. A project holds "img:ID" and a small thumbnail.
import { collection, doc, getDoc, getDocs, query, where, writeBatch } from "firebase/firestore/lite";
import { blobToAddress, fitAddress, thumbnail } from "@/shared/lib/image";
import { clean, project } from "./clean";
import { KINDS } from "./db";
import { store } from "./firebase";

const SLOTS = ["photo", "circuit"], idOf = address => (address?.startsWith("img:") ? address.slice(4) : null);

// Firestore cannot keep a list inside a list
const pack = p => ({ ...p, art: p.art && { kind: p.art[0], pins: p.art[1] }, tables: p.tables.map(t => ({ ...t, rows: t.rows.map(cells => ({ cells })) })) });
const unpack = r => project({ ...r, art: r.art && [r.art.kind, r.art.pins], tables: (r.tables || []).map(t => ({ ...t, rows: t.rows.map(x => x.cells) })) });

const REASONS = {
  "permission-denied": "Firebase refused this. Sign in again, and check that the rules from firestore.rules are published.",
  "resource-exhausted": "Today's free Firebase limit is used up. It resets once a day.",
  unavailable: "Firebase could not be reached. Check the internet connection and try again.",
  unauthenticated: "Your sign-in has expired. Sign in again."
};
async function friendly(work) {
  try { return await work(); }
  catch (e) { console.error(e); throw REASONS[e.code] ? new Error(REASONS[e.code], { cause: e }) : e; }
}
const read = async source => (await getDocs(source)).docs.map(d => ({ ...d.data(), id: d.id }));

let known = { projects: [], components: [], categories: [] }; // what this tab loaded last
export const loadAll = ({ admin } = {}) => friendly(async () => {
  const projects = collection(store, "projects");
  const [p, components, categories] = await Promise.all([
    read(admin ? projects : query(projects, where("status", "==", "published"))), admin ? read(collection(store, "components")) : [], read(collection(store, "categories"))
  ]);
  known = {
    projects: p.map(unpack).sort((a, b) => b.pinned - a.pinned || b.created_at.localeCompare(a.created_at)),
    components: components.map(clean.components).sort((a, b) => a.name.localeCompare(b.name)),
    categories: categories.map(clean.categories).sort((a, b) => a.order - b.order)
  };
  return known;
});

/* ---------- Images ---------- */
const images = new Map(); // id -> data address. Deleted images stay here so Undo can upload them again.
async function getImage(id) {
  if (!images.has(id)) {
    const found = await getDoc(doc(store, "images", id));
    if (!found.exists()) return null;
    images.set(id, found.data().data);
  }
  return images.get(id);
}
export const saveImage = blobToAddress; // uploaded together with the project
export const loadImage = address => (idOf(address) ? friendly(() => getImage(idOf(address))) : Promise.resolve(address));

// id -> true when a published project shows it
function imageUse(projects) {
  const use = new Map();
  for (const p of projects) for (const s of SLOTS) { const id = idOf(p[s]); if (id) use.set(id, use.get(id) || p.status === "published"); }
  return use;
}
// Swaps new photos for "img:ID" and keeps the thumbnail in step with the cover
async function storePhotos(p) {
  p = { ...p };
  for (const s of SLOTS) if (p[s]?.startsWith("data:")) { const id = crypto.randomUUID(); images.set(id, await fitAddress(p[s])); p[s] = "img:" + id; }
  const cover = p.photo || p.circuit;
  if (p.thumbOf !== cover) {
    const full = cover && (idOf(cover) ? await getImage(idOf(cover)) : cover);
    p.thumb = !full ? null : full.startsWith("data:") ? await thumbnail(full) : full; p.thumbOf = cover;
  }
  return p;
}

/* ---------- Writing ---------- */
// ops: { projects: { put: [], del: [ids], clear: true }, components: ..., categories: ... }
export const write = ops => friendly(async () => {
  const jobs = [], add = (size, run) => jobs.push({ size, run }), before = imageUse(known.projects);
  const next = new Map(known.projects.map(p => [p.id, p])), removals = [];
  for (const kind of KINDS.filter(k => ops[k])) {
    const { put = [], del = [], clear } = ops[kind], records = [];
    for (const r of put) records.push(kind === "projects" ? await storePhotos(project(r)) : clean[kind](r));
    const kept = new Set(records.map(r => r.id)), gone = [...new Set([...(clear ? known[kind].map(r => r.id) : []), ...del])].filter(id => !kept.has(id));
    for (const id of gone) { removals.push([kind, id]); if (kind === "projects") next.delete(id); }
    for (const r of records) {
      const data = kind === "projects" ? pack(r) : r; if (kind === "projects") next.set(r.id, r);
      add(JSON.stringify(data).length, b => b.set(doc(store, kind, r.id), data));
    }
  }
  const after = imageUse(next.values()), uploads = [];
  for (const [id, shown] of after) {
    const isNew = !before.has(id);
    if (isNew && images.has(id)) { const data = images.get(id); uploads.push({ size: data.length, run: b => b.set(doc(store, "images", id), { data, public: shown }) }); }
    else if (!isNew && before.get(id) !== shown) add(100, b => b.update(doc(store, "images", id), { public: shown }));
  }
  for (const id of before.keys()) if (!after.has(id)) { await getImage(id); removals.push(["images", id]); }

  // Small changes go as one all-or-nothing batch. Large ones are split: photos first, deletions last.
  let batch = writeBatch(store), size = 0, count = 0;
  for (const job of [...uploads, ...jobs, ...removals.map(([kind, id]) => ({ size: 100, run: b => b.delete(doc(store, kind, id)) }))]) {
    if (count && (size + job.size > 8_000_000 || count >= 400)) { await batch.commit(); batch = writeBatch(store); size = count = 0; }
    job.run(batch); size += job.size; count++;
  }
  if (count) await batch.commit();
});

// Only the admin may read this address; see firestore.rules
export async function isAdmin() {
  try { await getDoc(doc(store, "admin", "check")); return true; }
  catch (e) { if (e.code === "permission-denied") return false; throw e; }
}
