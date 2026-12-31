// Gives every record one fixed shape, including ones saved by older versions of the site.
import { lines } from "@/shared/lib/text";

const list = v => (Array.isArray(v) ? v : []);
const str = v => (v == null ? "" : String(v));
const imageSrc = s => (/^(data:image\/|https:\/\/|img:)/.test(s || "") ? s : null);
const pairs = v => list(v).map(x => ({ title: str(x.title), text: str(x.text) }));

function oldParts(text) {
  return lines(text).map(s => {
    const m = s.match(/^(.*?)\s*[x×]\s*(\d+)$/i);
    return { name: m ? m[1] : s, qty: m ? +m[2] : 1, note: "" };
  });
}
const oldSteps = text => lines(text).map(s => ({ title: s.replace(/^\d+[.)]\s*/, ""), text: "" }));

function table(t) {
  const heads = list(t.heads).map(str);
  const rows = list(t.rows).map(r => heads.map((_, i) => str(r[i])));
  return { heads, rows, notes: rows.map((_, i) => str(t.notes?.[i])) };
}

export function project(r) {
  const now = new Date().toISOString();
  return {
    id: str(r.id), created_at: str(r.created_at) || now, updated_at: str(r.updated_at || r.created_at) || now,
    status: r.status === "draft" ? "draft" : "published", pinned: !!r.pinned,
    title: str(r.title), short: str(r.short), intro: str(r.intro), cat: str(r.cat),
    level: str(r.level) || "Beginner", mins: +r.mins || null,
    photo: imageSrc(r.photo), circuit: imageSrc(r.circuit), art: r.art || null, thumb: imageSrc(r.thumb), thumbOf: r.thumbOf ? str(r.thumbOf) : null, code: str(r.code),
    parts: (typeof r.parts === "string" ? oldParts(r.parts) : list(r.parts)).map(p => ({ name: str(p.name), qty: +p.qty || 1, note: str(p.note) })),
    tables: list(r.tables).map(table),
    steps: pairs(typeof r.steps === "string" ? oldSteps(r.steps) : r.steps),
    learn: str(r.learn), explain: str(r.explain), warn: str(r.warn),
    notes: pairs(r.notes), faq: pairs(r.faq)
  };
}
export const component = c => ({ id: str(c.id), name: str(c.name), pins: list(c.pins).map(str) });
export const category = c => ({ id: str(c.id), name: str(c.name), order: +c.order || 0 });
export const clean = { projects: project, components: component, categories: category };
