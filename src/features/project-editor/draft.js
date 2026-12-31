// Pure helpers for the project being edited. None of them change the project they are given.
import { project } from "@/data/clean";
import { pinsOf } from "@/features/component-library/uses";
import { missing } from "@/features/project-admin/readiness";
import { now, same, uid } from "@/shared/lib/text";

export const PAIR_LISTS = ["steps", "faq", "notes"];
export const newProject = () => project({ id: uid(), status: "draft", created_at: now(), parts: [{ name: "Arduino Uno", qty: 1 }] });

// setAt(project, "tables.0.heads.1", "LED")
export function setAt(target, path, value) {
  const [key, ...rest] = path.split("."), copy = Array.isArray(target) ? [...target] : { ...target };
  copy[key] = rest.length ? setAt(target[key], rest.join("."), value) : value;
  return copy;
}
// Unchanged photos are the same string, so this stays fast
export const changed = (a, b) => a !== b && Object.keys(a).some(k => a[k] !== b[k] && JSON.stringify(a[k]) !== JSON.stringify(b[k]));

const filled = row => row.some(v => v.trim());
const boardOf = p => p.tables[0]?.heads[0] || p.parts.find(x => /arduino|esp|board/i.test(x.name) && !/breadboard/i.test(x.name))?.name || "Arduino Uno";
export const newTable = p => ({ heads: [boardOf(p), ""], rows: [["", ""]], notes: [""] });
export const addRow = t => ({ ...t, rows: [...t.rows, t.heads.map(() => "")], notes: [...t.notes, ""] });
export const removeRow = (t, n) => ({ ...t, rows: t.rows.toSpliced(n, 1), notes: t.notes.toSpliced(n, 1) });
export const addColumn = t => ({ ...t, heads: [...t.heads, ""], rows: t.rows.map(r => [...r, ""]) });
export const removeColumn = t => ({ ...t, heads: t.heads.slice(0, -1), rows: t.rows.map(r => r.slice(0, -1)) });
export function addEveryPin(t, components) {
  const pins = pinsOf(components, t.heads[1]).filter(v => !t.rows.some(r => same(r[1], v)));
  if (!pins.length) return null;
  const keep = t.rows.map((_, i) => i).filter(i => filled(t.rows[i]));
  return { ...t, rows: [...keep.map(i => t.rows[i]), ...pins.map(v => t.heads.map((_, c) => (c === 1 ? v : "")))], notes: [...keep.map(i => t.notes[i]), ...pins.map(() => "")] };
}
// One table for each part that has pins and no table yet
export function tablesForParts(p, components) {
  const board = boardOf(p), skip = n => !n || same(n, board) || /resistor|breadboard|wire|cable|supply/i.test(n) || !pinsOf(components, n).length || p.tables.some(t => t.heads.some(h => same(h, n)));
  return [...new Set(p.parts.map(x => x.name))].filter(n => !skip(n)).map(n => ({ heads: [board, n], rows: pinsOf(components, n).map(v => ["", v]), notes: pinsOf(components, n).map(() => "") }));
}

// Tidies the draft for saving. Returns { problem, focus } or { ops }.
export function prepare(draft, status, { components, categories }) {
  for (const [i, t] of draft.tables.entries()) {
    const empty = t.heads.findIndex(h => !h.trim());
    if (empty >= 0 && t.rows.some(filled)) return { problem: "Choose a component in every heading of the wiring table.", focus: `tables.${i}.heads.${empty}` };
  }
  const p = {
    ...draft, status, updated_at: now(), title: draft.title.trim(), cat: draft.cat.trim(),
    parts: draft.parts.filter(x => x.name.trim()).map(x => ({ ...x, name: x.name.trim() })),
    tables: draft.tables.map(t => { const keep = t.rows.map((_, i) => i).filter(i => filled(t.rows[i])); return { heads: t.heads.map(h => h.trim()), rows: keep.map(i => t.rows[i].map(v => v.trim())), notes: keep.map(i => t.notes[i].trim()) }; }).filter(t => t.rows.length)
  };
  for (const k of PAIR_LISTS) p[k] = p[k].filter(x => x.title.trim() || x.text.trim());

  const need = status === "published" ? missing(p) : p.title ? [] : [["title", "a name"]];
  if (need.length) return { problem: `${status === "published" ? "Before publishing" : "To save this draft"}, add ${need.map(n => n[1]).join(", ")}.`, focus: need[0][0] };

  const ops = { projects: { put: [p] } }, fresh = new Map(); // names typed for the first time join the library
  for (const name of [...p.parts.map(x => x.name), ...p.tables.flatMap(t => t.heads)]) if (!components.some(c => same(c.name, name))) fresh.set(name.toLowerCase(), { id: uid(), name, pins: [] });
  for (const t of p.tables) t.heads.forEach((h, c) => { const f = fresh.get(h.toLowerCase()); if (f) f.pins = [...new Set([...f.pins, ...t.rows.map(r => r[c]).filter(Boolean)])]; });
  if (fresh.size) ops.components = { put: [...fresh.values()] };
  const known = categories.find(c => same(c.name, p.cat));
  if (known) p.cat = known.name; else if (p.cat) ops.categories = { put: [{ id: uid(), name: p.cat, order: Math.max(-1, ...categories.map(c => c.order)) + 1 }] };
  return { ops };
}
