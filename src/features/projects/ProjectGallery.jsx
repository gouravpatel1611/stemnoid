import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useData } from "@/data/DataProvider";
import { plural, same } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { PartFilter } from "./PartFilter";
import { ProjectCard } from "./ProjectCard";
import { matchParts, partOptions } from "./matchParts";
import "./projects.css";

export function ProjectGallery() {
  const { projects, categories, status } = useData();
  // The category and parts are kept in the address, so Back returns to the same list and it can be shared
  const [params, setParams] = useSearchParams(), [query, setQuery] = useState("");
  const live = useMemo(() => projects.filter(p => p.status === "published"), [projects]), options = useMemo(() => partOptions(live), [live]);
  const names = categories.map(c => c.name).filter(n => live.some(p => same(p.cat, n)));
  const chosen = names.find(n => n === params.get("category")) || "", q = query.trim().toLowerCase();
  const parts = [...new Set(params.getAll("part").map(n => options.find(o => same(o.value, n))?.value).filter(Boolean))];
  const go = (category, list) => setParams([...(category ? [["category", category]] : []), ...list.map(n => ["part", n])], { replace: true, preventScrollReset: true });

  const found = live.filter(p => (!chosen || same(p.cat, chosen)) && [p.title, p.short, p.cat, ...p.parts.map(x => x.name)].join(" ").toLowerCase().includes(q));
  const { all, some } = matchParts(found, parts), total = parts.length ? all.length + some.length : found.length;
  const groups = !parts.length ? [{ rows: found.map(project => ({ project })) }]
    : [{ title: parts.length > 1 ? `${plural(all.length, "project")} with ${parts.length === 2 ? "both" : `all ${parts.length}`} parts` : `${plural(all.length, "project")} with ${parts[0]}`, rows: all }, { title: `${all.length ? `${some.length} more` : plural(some.length, "project")} with ${parts.length === 2 ? "one" : "some"} of them`, rows: some }].filter(g => g.rows.length);
  const note = status === "loading" ? "" : status !== "ready" ? `The projects could not be loaded. ${status.message}` : total ? "" : !live.length ? "Projects will appear here once they are published."
    : parts.length ? "No project matches. Remove a part, clear the search, or choose All projects." : "No project matches. Try another word or choose All projects.";

  return <section className="gallery" id="projects"><div className="wrap">
    <h2>Projects you can build yourself</h2>
    <p>Search by name, or add the parts you have to see what you can make with them.</p>
    <div className="finders">
      <label className="findbox"><Icon name="search" /><input className="input" type="search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <PartFilter options={options} chosen={parts} onChange={list => go(chosen, list)} />
    </div>
    <div className="filter" role="group" aria-label="Filter projects by category">{["", ...names].map(n => <button type="button" key={n} aria-pressed={n === chosen} onClick={() => go(n, parts)}>{n || "All projects"}</button>)}</div>
    {groups.map(g => <div className="group" key={g.title || "every"}>{g.title && <h3 className="group-title">{g.title}</h3>}<ul className="projects">{g.rows.map(r => <li key={r.project.id}><ProjectCard project={r.project} needs={r.needs} /></li>)}</ul></div>)}
    <p role="status">{note}</p>
  </div></section>;
}
