import { useState } from "react";
import { useSearchParams } from "react-router";
import { useData } from "@/data/DataProvider";
import { LEVELS } from "@/shared/lib/levels";
import { same } from "@/shared/lib/text";
import { BulkBar } from "./BulkBar";
import { ProjectRow } from "./ProjectRow";
import { useProjectActions } from "./useProjectActions";
import "./project-list.css";

const SORTS = { edited: (a, b) => b.updated_at.localeCompare(a.updated_at), name: (a, b) => a.title.localeCompare(b.title) };

export function ProjectListPage() {
  const { projects, categories } = useData(), actions = useProjectActions();
  const [params, setParams] = useSearchParams(), [query, setQuery] = useState(""), [picked, setPicked] = useState(() => new Set());
  // Filters live in the address, so Back returns to the same list
  const get = key => params.get(key) || "", grouped = get("group") !== "off";
  const set = (key, value) => setParams(old => { value ? old.set(key, value) : old.delete(key); return old; }, { replace: true, preventScrollReset: true, flushSync: true });
  const select = (key, label, options) => <select className="input" aria-label={label} value={get(key)} onChange={e => set(key, e.target.value)}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>;

  const q = query.trim().toLowerCase(), cat = get("cat"), status = get("status"), level = get("level");
  const found = projects.filter(p => (!cat || same(p.cat, cat)) && (!status || p.status === status) && (!level || p.level === level) && [p.title, p.short, ...p.parts.map(x => x.name)].join(" ").toLowerCase().includes(q));
  if (SORTS[get("sort")]) found.sort(SORTS[get("sort")]);
  const ids = found.filter(p => picked.has(p.id)).map(p => p.id); // hidden projects are never changed
  const pick = (id, on) => setPicked(old => { const next = new Set(old); on ? next.add(id) : next.delete(id); return next; });

  const row = p => <ProjectRow key={p.id} project={p} picked={picked.has(p.id)} onPick={pick} showCategory={!grouped} actions={actions} />;
  const groups = [...categories.map(c => [c.name, found.filter(p => same(p.cat, c.name))]), ["No category", found.filter(p => !categories.some(c => same(c.name, p.cat)))]].filter(g => g[1].length);

  return <>
    <header className="bar"><h1>Projects</h1></header>
    <div className="tools">
      <input className="input" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name or component" aria-label="Search projects" />
      {select("cat", "Category", [["", "All categories"], ...categories.map(c => [c.name, c.name])])}
      {select("status", "Status", [["", "Any status"], ["published", "Published"], ["draft", "Draft"]])}
      {select("level", "Level", [["", "Any level"], ...LEVELS.map(l => [l, l])])}
      {select("sort", "Sort by", [["", "Newest first"], ["edited", "Last edited"], ["name", "Name A to Z"]])}
      <label className="tick"><input type="checkbox" checked={grouped} onChange={e => set("group", e.target.checked ? "" : "off")} /> Divide by category</label>
    </div>
    <BulkBar ids={ids} total={found.length} categories={categories} onAll={on => setPicked(new Set(on ? found.map(p => p.id) : []))} actions={actions} />
    {!found.length ? <p className="empty">{projects.length ? "No project matches these filters." : "No projects yet. Choose New project to add one."}</p>
      : grouped ? groups.map(([name, list]) => <section className="group" key={name}><h2>{name} <span className="dim">{list.length}</span></h2><ul className="rows">{list.map(row)}</ul></section>)
      : <ul className="rows group">{found.map(row)}</ul>}
  </>;
}
